import { HindsightClient } from '@vectorize-io/hindsight-client';
import { MemoryItem } from '../src/types/contextguard';
import { scoreMemoryRelevance } from '../src/lib/contextEngine';

export interface HindsightStatus {
  configured: boolean;
  mode: 'cloud' | 'self-hosted' | 'local-fallback';
  endpoint: string;
  lastSyncAt?: string;
  lastError?: string;
}

async function withHindsightTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

class HindsightAdapter {
  private client: HindsightClient | null = null;
  private status: HindsightStatus;
  private cooldownUntil = 0;

  constructor() {
    const apiKey = (process.env.HINDSIGHT_API_KEY || '').trim();
    const baseUrl = (process.env.HINDSIGHT_API_URL || 'https://api.hindsight.vectorize.io').trim();
    const isSelfHosted = baseUrl.includes('localhost') || baseUrl.includes('127.0.0.1');

    if (apiKey || isSelfHosted) {
      this.client = new HindsightClient({
        baseUrl,
        ...(apiKey ? { apiKey } : {}),
      });
      this.status = {
        configured: true,
        mode: isSelfHosted ? 'self-hosted' : 'cloud',
        endpoint: baseUrl,
      };
    } else {
      this.status = {
        configured: false,
        mode: 'local-fallback',
        endpoint: baseUrl,
      };
    }
  }

  getStatus(): HindsightStatus {
    return { ...this.status };
  }

  private canAttemptCloud(): boolean {
    return Boolean(this.client) && Date.now() >= this.cooldownUntil;
  }

  private recordCloudFailure(msg: string) {
    this.status.lastError = msg;
    this.cooldownUntil = Date.now() + 30_000;
  }

  async ensureBank(bankId: string, name: string, mission: string): Promise<boolean> {
    if (!this.canAttemptCloud() || !this.client) return false;
    try {
      await withHindsightTimeout(
        this.client.createBank(bankId, { name, mission }),
        2500,
        'Hindsight createBank'
      );
      this.status.lastSyncAt = new Date().toISOString();
      this.status.lastError = undefined;
      return true;
    } catch (err) {
      this.recordCloudFailure(err instanceof Error ? err.message : 'Failed to create Hindsight bank');
      return false;
    }
  }

  async retainMemory(
    bankId: string,
    content: string,
    metadata: Record<string, string>
  ): Promise<{ synced: boolean; error?: string }> {
    if (!this.canAttemptCloud() || !this.client) {
      return { synced: false };
    }
    try {
      await withHindsightTimeout(
        this.client.retain(bankId, content, {
          timestamp: new Date(),
          metadata,
        }),
        2500,
        'Hindsight retain'
      );
      this.status.lastSyncAt = new Date().toISOString();
      this.status.lastError = undefined;
      return { synced: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Hindsight retain failed';
      this.recordCloudFailure(msg);
      return { synced: false, error: msg };
    }
  }

  async recallMemories(
    bankId: string,
    query: string,
    contextId: string,
    localMemories: MemoryItem[],
    limit = 6
  ): Promise<{
    memories: MemoryItem[];
    hindsightResults: Array<{ text: string; type?: string }>;
    synced: boolean;
  }> {
    let hindsightResults: Array<{ text: string; type?: string }> = [];
    let synced = false;

    if (this.canAttemptCloud() && this.client) {
      try {
        const res = await withHindsightTimeout(
          this.client.recall(bankId, query, { budget: 'mid' }),
          2500,
          'Hindsight recall'
        );
        if (Array.isArray(res?.results)) {
          hindsightResults = res.results.slice(0, limit).map((r) => ({
            text: r.text,
            type: r.type ?? undefined,
          }));
          synced = true;
          this.status.lastSyncAt = new Date().toISOString();
          this.status.lastError = undefined;
        }
      } catch (err) {
        this.recordCloudFailure(err instanceof Error ? err.message : 'Hindsight recall failed');
      }
    }

    // Score local persistent memories strictly within the active context (and never disposable)
    const ranked = localMemories
      .filter((m) => m.contextId === contextId && m.tier === 'ACTIVE')
      .map((m) => ({
        memory: m,
        score: scoreMemoryRelevance(query, m, contextId),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((entry) => ({
        ...entry.memory,
        relevanceScore: Math.max(entry.memory.relevanceScore, entry.score),
      }));

    return { memories: ranked, hindsightResults, synced };
  }

  async reflectOnBank(
    bankId: string,
    query: string
  ): Promise<{ text: string | null; synced: boolean }> {
    if (!this.canAttemptCloud() || !this.client) {
      return { text: null, synced: false };
    }
    try {
      const res = await withHindsightTimeout(
        this.client.reflect(bankId, query),
        2500,
        'Hindsight reflect'
      );
      this.status.lastSyncAt = new Date().toISOString();
      this.status.lastError = undefined;
      return { text: res?.text ?? null, synced: true };
    } catch (err) {
      this.recordCloudFailure(err instanceof Error ? err.message : 'Hindsight reflect failed');
      return { text: null, synced: false };
    }
  }

  async clearBank(bankId: string): Promise<boolean> {
    if (!this.client) return false;
    try {
      await this.client.deleteBank(bankId);
      this.status.lastSyncAt = new Date().toISOString();
      return true;
    } catch (err) {
      this.status.lastError = err instanceof Error ? err.message : 'Hindsight deleteBank failed';
      return false;
    }
  }
}

export const hindsightAdapter = new HindsightAdapter();
