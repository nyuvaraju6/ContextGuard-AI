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

class HindsightAdapter {
  private client: HindsightClient | null = null;
  private status: HindsightStatus;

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

  async ensureBank(bankId: string, name: string, mission: string): Promise<boolean> {
    if (!this.client) return false;
    try {
      await this.client.createBank(bankId, { name, mission });
      this.status.lastSyncAt = new Date().toISOString();
      this.status.lastError = undefined;
      return true;
    } catch (err) {
      this.status.lastError = err instanceof Error ? err.message : 'Failed to create Hindsight bank';
      return false;
    }
  }

  async retainMemory(
    bankId: string,
    content: string,
    metadata: Record<string, string>
  ): Promise<{ synced: boolean; error?: string }> {
    if (!this.client) {
      return { synced: false };
    }
    try {
      await this.client.retain(bankId, content, {
        timestamp: new Date(),
        metadata,
      });
      this.status.lastSyncAt = new Date().toISOString();
      this.status.lastError = undefined;
      return { synced: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Hindsight retain failed';
      this.status.lastError = msg;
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

    if (this.client) {
      try {
        const res = await this.client.recall(bankId, query, { budget: 'mid' });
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
        this.status.lastError = err instanceof Error ? err.message : 'Hindsight recall failed';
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
    if (!this.client) {
      return { text: null, synced: false };
    }
    try {
      const res = await this.client.reflect(bankId, query);
      this.status.lastSyncAt = new Date().toISOString();
      this.status.lastError = undefined;
      return { text: res?.text ?? null, synced: true };
    } catch (err) {
      this.status.lastError = err instanceof Error ? err.message : 'Hindsight reflect failed';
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
