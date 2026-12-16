import { ArrowRight } from 'lucide-react';
import { ContextStatus, MemoryTier, RoutingAction, WorkspaceState } from '../types/contextguard';
import { ConsoleTab } from './ConsoleShell';

interface DashboardViewProps {
  state: WorkspaceState;
  onNavigate: (tab: ConsoleTab) => void;
}

export function DashboardView({ state, onNavigate }: DashboardViewProps) {
  const activeContexts = state.contexts.filter((c) => c.status === ContextStatus.ACTIVE);
  const archivedContexts = state.contexts.filter((c) => c.status === ContextStatus.ARCHIVED);
  const retainedMemories = state.memories.filter((m) => m.tier !== MemoryTier.DISPOSABLE);
  const excludedCount =
    state.memories.filter((m) => m.tier === MemoryTier.DISPOSABLE).length +
    state.turns.filter((t) => t.classification?.action === RoutingAction.DISCARD).length;

  const assistantTurns = state.turns.filter((t) => t.role === 'assistant');
  const totalSavedTokens = assistantTurns.reduce((sum, t) => sum + t.metrics.tokensSaved, 0);
  const totalBaselineTokens = assistantTurns.reduce((sum, t) => sum + t.metrics.baselineInputTokens, 0);
  const savedPct =
    totalBaselineTokens > 0 ? Math.round((totalSavedTokens / totalBaselineTokens) * 100) : 0;

  const switchingAccuracy = state.lastEvaluation
    ? `${state.lastEvaluation.contextSwitchAccuracyPct}%`
    : 'Run Benchmark';

  const recentOps = state.activities.slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c]">
            Operations Overview
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Live context isolation, Hindsight memory curation, and measured token efficiency.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('workspace')}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Open AI Workspace
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Total Conversations</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#0f1e1c] tabular-nums">
            {Math.ceil(state.turns.length / 2)}
          </div>
          <div className="mt-1 text-xs text-stone-500 tabular-nums">
            {state.turns.length} processed turns
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Active / Archived Contexts</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#0f1e1c] tabular-nums">
            {activeContexts.length} / {archivedContexts.length}
          </div>
          <div className="mt-1 text-xs text-stone-500">
            Isolated per-objective memory banks
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Retained / Excluded Items</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#0f1e1c] tabular-nums">
            {retainedMemories.length} / {excludedCount}
          </div>
          <div className="mt-1 text-xs text-stone-500">
            Active curation across 3 memory tiers
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Measured Token Savings</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-teal-700 tabular-nums">
            {totalSavedTokens.toLocaleString()} ({savedPct}%)
          </div>
          <div className="mt-1 text-xs text-stone-500 tabular-nums">
            Switching Accuracy: {switchingAccuracy}
          </div>
        </div>
      </div>

      {/* Service Integration Health & Hindsight Status */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
            Hindsight Memory Status
          </h2>
          <div className="mt-3 space-y-2 text-xs text-stone-600">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span>Integration Mode</span>
              <span className="font-mono font-medium text-[#0f1e1c]">
                {state.health.hindsight.mode === 'cloud'
                  ? 'Hindsight Cloud Connected'
                  : state.health.hindsight.mode === 'self-hosted'
                    ? 'Self-Hosted OSS'
                    : 'Local Mirror (Key Unset)'}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span>Endpoint</span>
              <span className="font-mono text-stone-800 truncate max-w-[180px]">
                {state.health.hindsight.endpoint}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>User Corrections Learned</span>
              <span className="font-mono font-semibold text-teal-700 tabular-nums">
                {state.corrections.length}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
            Inference &amp; Storage Stack
          </h2>
          <div className="mt-3 space-y-2 text-xs text-stone-600">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span>Active AI Model</span>
              <span className="font-mono font-medium text-[#0f1e1c]">
                {state.health.llm.activeModel}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span>Session Context Cache</span>
              <span className="font-mono text-stone-800">{state.health.redis.mode}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Metadata Store</span>
              <span className="font-mono text-stone-800">{state.health.database.mode}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
            Active Objective Scope
          </h2>
          {(() => {
            const active =
              state.contexts.find((c) => c.id === state.activeContextId) || state.contexts[0];
            if (!active) return null;
            return (
              <div className="mt-3 space-y-2">
                <div className="text-sm font-semibold text-teal-800">{active.name}</div>
                <p className="text-xs leading-relaxed text-stone-600">{active.objective}</p>
                <div className="pt-1 font-mono text-xs text-stone-500 truncate">
                  Bank: {active.bankId}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Recent AI Operations Table */}
      <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
            Recent ContextGuard Operations
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('activity')}
            className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
          >
            View full log
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-[#fafbfa] text-stone-500">
              <tr>
                <th className="px-5 py-3 font-medium">Event</th>
                <th className="px-5 py-3 font-medium">Summary</th>
                <th className="px-5 py-3 font-medium">Context</th>
                <th className="px-5 py-3 font-medium">Hindsight Op</th>
                <th className="px-5 py-3 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {recentOps.map((ev) => (
                <tr key={ev.id} className="hover:bg-stone-50">
                  <td className="px-5 py-3 font-mono font-medium text-stone-800 whitespace-nowrap">
                    {ev.type}
                  </td>
                  <td className="px-5 py-3 text-stone-700">{ev.summary}</td>
                  <td className="px-5 py-3 text-stone-500 whitespace-nowrap">
                    {ev.contextName || 'Global'}
                  </td>
                  <td className="px-5 py-3 font-mono text-teal-700 whitespace-nowrap">
                    {ev.hindsightOperation || '—'}
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-stone-500 tabular-nums whitespace-nowrap">
                    {new Date(ev.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
