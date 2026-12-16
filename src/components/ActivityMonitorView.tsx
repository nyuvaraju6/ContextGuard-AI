import { useState } from 'react';
import { ActivityEventType, WorkspaceState } from '../types/contextguard';

interface ActivityMonitorViewProps {
  state: WorkspaceState;
}

type FilterBucket = 'ALL' | 'SWITCHES' | 'HINDSIGHT' | 'CORRECTIONS' | 'SECURITY';

export function ActivityMonitorView({ state }: ActivityMonitorViewProps) {
  const [filter, setFilter] = useState<FilterBucket>('ALL');

  const events = state.activities.filter((ev) => {
    if (filter === 'ALL') return true;
    if (filter === 'SWITCHES') return ev.type === 'CONTEXT_SWITCHED' || ev.type === 'OBJECTIVE_DETECTED';
    if (filter === 'HINDSIGHT') return Boolean(ev.hindsightOperation);
    if (filter === 'CORRECTIONS') return ev.type === 'USER_CORRECTION_RECEIVED';
    if (filter === 'SECURITY') return ev.type === 'SECURITY_FILTER_TRIGGERED';
    return true;
  });

  const typeTone = (t: ActivityEventType) => {
    if (t === 'SECURITY_FILTER_TRIGGERED') return 'text-rose-700';
    if (t === 'USER_CORRECTION_RECEIVED') return 'text-teal-700';
    if (t === 'CONTEXT_SWITCHED') return 'text-amber-700';
    if (t === 'MEMORY_RETAINED' || t === 'MEMORY_RECALLED') return 'text-teal-800';
    return 'text-[#0f1e1c]';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c]">
            AI Activity Monitor
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Audit trail of objective detection, context switching, Hindsight memory operations, and security checks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone-100 p-1">
          {(
            [
              ['ALL', 'All Events'],
              ['SWITCHES', 'Routing'],
              ['HINDSIGHT', 'Hindsight Ops'],
              ['CORRECTIONS', 'Corrections'],
              ['SECURITY', 'Security'],
            ] as Array<[FilterBucket, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === id
                  ? 'bg-white text-[#0f1e1c] shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
        {events.length === 0 ? (
          <div className="p-10 text-center text-xs text-stone-500">
            No activity events match the selected filter.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {events.map((ev) => (
              <div key={ev.id} className="flex flex-col gap-1.5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`font-mono font-semibold ${typeTone(ev.type)}`}>
                      {ev.type}
                    </span>
                    {ev.contextName && (
                      <>
                        <span className="text-stone-300" aria-hidden="true">·</span>
                        <span className="text-stone-600">{ev.contextName}</span>
                      </>
                    )}
                    {ev.hindsightOperation && (
                      <>
                        <span className="text-stone-300" aria-hidden="true">·</span>
                        <span className="font-mono text-teal-700">
                          hindsight.{ev.hindsightOperation}()
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-sm font-medium text-[#0f1e1c]">{ev.summary}</div>
                  <div className="text-xs text-stone-600">{ev.detail}</div>
                </div>
                <div className="font-mono text-xs text-stone-500 tabular-nums shrink-0">
                  {new Date(ev.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
