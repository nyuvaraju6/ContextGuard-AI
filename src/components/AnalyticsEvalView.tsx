import { Play } from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MemoryTier, RoutingAction, WorkspaceState } from '../types/contextguard';

interface AnalyticsEvalViewProps {
  state: WorkspaceState;
  onRunEvaluation: () => Promise<void>;
}

export function AnalyticsEvalView({ state, onRunEvaluation }: AnalyticsEvalViewProps) {
  const [running, setRunning] = useState(false);

  const assistantTurns = state.turns.filter((t) => t.role === 'assistant');
  const measuredBaselineTokens = assistantTurns.reduce((acc, t) => acc + t.metrics.baselineInputTokens, 0);
  const measuredGuardedTokens = assistantTurns.reduce((acc, t) => acc + t.metrics.inputTokens, 0);
  const measuredTokensSaved = Math.max(0, measuredBaselineTokens - measuredGuardedTokens);
  const avgMeasuredLatency =
    assistantTurns.length > 0
      ? Math.round(assistantTurns.reduce((acc, t) => acc + t.metrics.latencyMs, 0) / assistantTurns.length)
      : 0;

  const estimatedCostSavedPer10kTurnsUsd =
    assistantTurns.length > 0
      ? (((measuredTokensSaved / assistantTurns.length) * 10_000) / 1_000_000) * 0.3
      : 0;

  const turnChartData = assistantTurns.map((t, idx) => ({
    label: `Turn ${idx + 1}`,
    Baseline: t.metrics.baselineInputTokens,
    ContextGuard: t.metrics.inputTokens,
  }));

  const memoryDistributionData = [
    {
      tier: 'Active',
      Count: state.memories.filter((m) => m.tier === MemoryTier.ACTIVE).length,
    },
    {
      tier: 'Archived',
      Count: state.memories.filter((m) => m.tier === MemoryTier.ARCHIVED).length,
    },
    {
      tier: 'Disposable',
      Count: state.memories.filter((m) => m.tier === MemoryTier.DISPOSABLE).length,
    },
  ];

  const evalData = state.lastEvaluation;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c]">
            Analytics &amp; Mode A vs Mode B Evaluation
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Live measured token consumption, memory tier growth, and synthetic benchmark accuracy.
          </p>
        </div>
        <button
          type="button"
          disabled={running}
          onClick={async () => {
            setRunning(true);
            try {
              await onRunEvaluation();
            } finally {
              setRunning(false);
            }
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{running ? 'Running Benchmark...' : 'Run 12-Scenario Evaluation'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">
            Measured · Baseline vs ContextGuard
          </div>
          <div className="mt-2 font-mono text-xl font-semibold text-[#0f1e1c] tabular-nums">
            {measuredBaselineTokens.toLocaleString()} → {measuredGuardedTokens.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-teal-700 tabular-nums">
            {measuredTokensSaved.toLocaleString()} input tokens saved
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Measured · Avg Agent Latency</div>
          <div className="mt-2 font-mono text-xl font-semibold text-[#0f1e1c] tabular-nums">
            {avgMeasuredLatency} ms
          </div>
          <div className="mt-1 text-xs text-stone-500 tabular-nums">
            Across {assistantTurns.length} workspace responses
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">
            Measured · Benchmark Accuracy
          </div>
          <div className="mt-2 font-mono text-xl font-semibold text-teal-700 tabular-nums">
            {evalData ? `${evalData.classificationAccuracyPct}%` : 'Not Run Yet'}
          </div>
          <div className="mt-1 text-xs text-stone-500 tabular-nums">
            {evalData
              ? `Switch acc ${evalData.contextSwitchAccuracyPct}% · Noise excl ${evalData.noiseExclusionRatePct}%`
              : 'Click Run Evaluation to compute'}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">
            Estimated · Cost Saved / 10k Turns
          </div>
          <div className="mt-2 font-mono text-xl font-semibold text-[#0f1e1c] tabular-nums">
            ${estimatedCostSavedPer10kTurnsUsd.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-stone-500">
            Projected @ $0.30 per 1M input tokens
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
            Measured Input Tokens per Turn (Mode A Baseline vs Mode B ContextGuard)
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={turnChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#78716C' }} />
                <YAxis tick={{ fontSize: 12, fill: '#78716C' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Baseline" fill="#A8A29E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ContextGuard" fill="#0F766E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
            Memory Distribution by Tier
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={memoryDistributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="tier" tick={{ fontSize: 12, fill: '#78716C' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#78716C' }} />
                <Tooltip />
                <Bar dataKey="Count" fill="#0F1E1C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {evalData && (
        <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-5 py-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
                Synthetic Benchmark Outcomes ({evalData.totalCases} Labelled Scenarios)
              </h2>
              <p className="text-xs text-stone-500 tabular-nums">
                Measured Token Reduction: {evalData.measuredTokenSavingsPct}% · Avg Router Latency:{' '}
                {evalData.avgLatencyMs}ms
              </p>
            </div>
            <div className="font-mono text-xs text-stone-500 tabular-nums">
              Run: {new Date(evalData.executedAt).toLocaleTimeString()}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-[#fafbfa] text-stone-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Scenario</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Expected</th>
                  <th className="px-5 py-3 font-medium">Predicted</th>
                  <th className="px-5 py-3 font-medium text-right">Mode A</th>
                  <th className="px-5 py-3 font-medium text-right">Mode B</th>
                  <th className="px-5 py-3 font-medium text-right">Saved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {evalData.outcomes.map((row) => (
                  <tr key={row.caseId} className="hover:bg-stone-50">
                    <td className="px-5 py-3 font-medium text-[#0f1e1c]">{row.title}</td>
                    <td className="px-5 py-3 font-mono text-stone-500">{row.category}</td>
                    <td className="px-5 py-3 font-mono text-stone-700">{row.expectedAction}</td>
                    <td
                      className={`px-5 py-3 font-mono font-semibold ${
                        row.actionMatched ? 'text-teal-700' : 'text-rose-700'
                      }`}
                    >
                      {row.predictedAction} {row.actionMatched ? '✓' : '✗'}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-stone-600 tabular-nums">
                      {row.baselineTokens}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-teal-700 tabular-nums">
                      {row.contextGuardTokens}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-teal-800 tabular-nums">
                      -{row.tokenSavingsPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
          Live Classification Action Counts
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {Object.values(RoutingAction).map((act) => {
            const count = state.turns.filter((t) => t.classification?.action === act).length;
            return (
              <div key={act} className="rounded-lg border border-stone-200 bg-[#fafbfa] p-3">
                <div className="font-mono text-[11px] text-stone-500">{act}</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#0f1e1c] tabular-nums">
                  {count}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
