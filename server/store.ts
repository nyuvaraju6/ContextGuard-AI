import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ActivityEvent,
  ChatTurn,
  ContextNode,
  CorrectionRecord,
  EvaluationRunResult,
  MemoryItem,
  UserProfile,
  UserSettings,
  WorkspaceState,
} from '../src/types/contextguard';
import { createInitialSeedData, DEMO_PROFILES } from './seedData';
import { hindsightAdapter } from './hindsightAdapter';
import { getLlmAvailability } from './llmAdapter';

const DATA_DIR =
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join(os.tmpdir(), 'contextguard-data')
    : path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'contextguard-db.json');

interface PersistedUserBucket {
  activeContextId: string;
  contexts: ContextNode[];
  memories: MemoryItem[];
  turns: ChatTurn[];
  corrections: CorrectionRecord[];
  activities: ActivityEvent[];
  settings: UserSettings;
  lastEvaluation?: EvaluationRunResult;
}

interface PersistedRoot {
  buckets: Record<string, PersistedUserBucket>;
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 120;
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

const AUTH_SECRET = process.env.AUTH_SECRET || 'contextguard-local-dev-hmac-secret';

export function signSessionToken(userId: string): string {
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(userId).digest('hex').slice(0, 16);
  return `${userId}.${sig}`;
}

export function verifySessionToken(token: string | undefined): UserProfile {
  if (token) {
    const [uid, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', AUTH_SECRET).update(uid || '').digest('hex').slice(0, 16);
    if (uid && sig === expected) {
      const found = DEMO_PROFILES.find((p) => p.userId === uid);
      if (found) return found;
    }
  }
  return DEMO_PROFILES[0];
}

export async function cacheActiveContextInRedis(
  userId: string,
  orgId: string,
  activeContextId: string
): Promise<void> {
  const url = (process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return;

  try {
    await fetch(`${url}/set/cg:active:${orgId}:${userId}/${encodeURIComponent(activeContextId)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(1500),
    });
  } catch {
    // Non-fatal optional Redis cache failure
  }
}

class WorkspaceStore {
  private root: PersistedRoot = { buckets: {} };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.root = JSON.parse(raw) as PersistedRoot;
      }
    } catch {
      this.root = { buckets: {} };
    }
  }

  private save() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.root, null, 2), 'utf-8');
    } catch {
      // Fallback safely to in-memory state on read-only serverless filesystems
    }
  }

  private bucketKey(user: UserProfile) {
    return `${user.orgId}::${user.userId}`;
  }

  getBucket(user: UserProfile): PersistedUserBucket {
    const key = this.bucketKey(user);
    if (!this.root.buckets[key]) {
      this.root.buckets[key] = createInitialSeedData(user);
      this.save();
    }
    return this.root.buckets[key];
  }

  updateBucket(user: UserProfile, updater: (bucket: PersistedUserBucket) => void): PersistedUserBucket {
    const bucket = this.getBucket(user);
    updater(bucket);
    this.save();
    return bucket;
  }

  resetBucket(user: UserProfile): PersistedUserBucket {
    const key = this.bucketKey(user);
    this.root.buckets[key] = createInitialSeedData(user);
    this.save();
    return this.root.buckets[key];
  }

  toWorkspaceState(user: UserProfile): WorkspaceState {
    const bucket = this.getBucket(user);
    const llmAvail = getLlmAvailability();
    const activeProvider =
      bucket.settings.preferredProvider === 'groq' && llmAvail.groqConfigured
        ? 'groq'
        : 'gemini';

    return {
      currentUser: user,
      availableUsers: DEMO_PROFILES,
      activeContextId: bucket.activeContextId,
      contexts: bucket.contexts,
      memories: bucket.memories,
      turns: bucket.turns,
      corrections: bucket.corrections,
      activities: bucket.activities,
      settings: bucket.settings,
      lastEvaluation: bucket.lastEvaluation,
      health: {
        hindsight: hindsightAdapter.getStatus(),
        llm: {
          geminiConfigured: llmAvail.geminiConfigured,
          groqConfigured: llmAvail.groqConfigured,
          activeProvider,
          activeModel: activeProvider === 'groq' ? bucket.settings.preferredModel : 'gemini-4-hydrogen',
        },
        redis: {
          configured: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
          mode: process.env.UPSTASH_REDIS_REST_URL ? 'upstash-rest' : 'in-memory',
        },
        database: {
          configured: Boolean(process.env.MONGODB_URI),
          mode: process.env.MONGODB_URI ? 'mongodb-atlas' : 'local-json-store',
        },
      },
    };
  }
}

export const workspaceStore = new WorkspaceStore();
