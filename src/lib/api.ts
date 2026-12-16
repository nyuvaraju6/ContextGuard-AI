import {
  ContextStatus,
  MemoryTier,
  RoutingAction,
  UserSettings,
  WorkspaceState,
} from '../types/contextguard';

let sessionToken: string | null = null;

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (sessionToken) {
    headers['x-cg-session'] = sessionToken;
  }
  return headers;
}

async function handleJson<T>(res: Response): Promise<T> {
  const raw = await res.text();
  let data: unknown = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(
        res.ok
          ? 'Server returned an invalid response format.'
          : `API endpoint unavailable (${res.status}): ${raw.slice(0, 80)}`
      );
    }
  }
  if (!res.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}

export async function fetchWorkspaceState(): Promise<WorkspaceState> {
  const res = await fetch('/api/state', { headers: buildHeaders() });
  return handleJson<WorkspaceState>(res);
}

export async function switchUserProfile(userId: string): Promise<WorkspaceState> {
  const res = await fetch('/api/auth/switch-profile', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ userId }),
  });
  const data = await handleJson<{ sessionToken: string; state: WorkspaceState }>(res);
  sessionToken = data.sessionToken;
  return data.state;
}

export async function processChatMessage(
  message: string,
  runBaselineComparison: boolean
) {
  const res = await fetch('/api/chat/process', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ message, runBaselineComparison }),
  });
  return handleJson<{
    classification: WorkspaceState['turns'][number]['classification'];
    userTurn: WorkspaceState['turns'][number];
    assistantTurn: WorkspaceState['turns'][number];
    state: WorkspaceState;
  }>(res);
}

export async function createContext(payload: {
  name: string;
  objective: string;
  domain: string;
}): Promise<WorkspaceState> {
  const res = await fetch('/api/contexts', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}

export async function updateContext(
  id: string,
  payload: {
    activate?: boolean;
    name?: string;
    status?: ContextStatus;
    createCheckpointLabel?: string;
  }
): Promise<WorkspaceState> {
  const res = await fetch(`/api/contexts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}

export async function mergeContexts(sourceId: string, targetId: string): Promise<WorkspaceState> {
  const res = await fetch('/api/contexts/merge', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ sourceId, targetId }),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}

export async function updateMemory(
  id: string,
  payload: {
    content?: string;
    tier?: MemoryTier;
    classification?: RoutingAction;
    tags?: string[];
  }
): Promise<WorkspaceState> {
  const res = await fetch(`/api/memories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}

export async function deleteMemory(id: string): Promise<WorkspaceState> {
  const res = await fetch(`/api/memories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildHeaders(),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}

export async function submitCorrection(payload: {
  turnId: string;
  correctedAction: RoutingAction;
  correctedContextId: string;
  reason: string;
}): Promise<WorkspaceState> {
  const res = await fetch('/api/corrections', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}

export async function runBenchmarkEvaluation(): Promise<WorkspaceState> {
  const res = await fetch('/api/evaluate', {
    method: 'POST',
    headers: buildHeaders(),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}

export async function updateSettings(updates: Partial<UserSettings>): Promise<WorkspaceState> {
  const res = await fetch('/api/settings', {
    method: 'PATCH',
    headers: buildHeaders(),
    body: JSON.stringify(updates),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}

export async function resetWorkspace(): Promise<WorkspaceState> {
  const res = await fetch('/api/reset', {
    method: 'POST',
    headers: buildHeaders(),
  });
  const data = await handleJson<{ state: WorkspaceState }>(res);
  return data.state;
}
