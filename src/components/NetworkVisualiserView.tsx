import { useState } from 'react';
import { ContextNode, ContextStatus, MemoryTier, WorkspaceState } from '../types/contextguard';

interface NetworkVisualiserViewProps {
  state: WorkspaceState;
  onActivateContext: (id: string) => Promise<void>;
}

export function NetworkVisualiserView({ state, onActivateContext }: NetworkVisualiserViewProps) {
  const [selectedContext, setSelectedContext] = useState<ContextNode | null>(
    state.contexts.find((c) => c.id === state.activeContextId) || state.contexts[0] || null
  );

  const visibleContexts = state.contexts.slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c]">
          Context Network Visualiser
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Real-time topology of user requests flowing through the AI Controller into isolated context nodes and Hindsight memory banks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-stone-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-xs text-stone-500">
            <span>Animated Information Routing Topology</span>
            <span className="font-mono text-teal-700">Retain · Recall · Reflect</span>
          </div>

          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 820 420"
              className="w-full min-w-[640px] h-auto"
              role="img"
              aria-label="ContextGuard AI routing network diagram"
            >
              <path
                d="M 155 210 L 255 210"
                fill="none"
                stroke="#0F766E"
                strokeWidth="2.5"
                className="animate-flow"
              />

              {visibleContexts.map((ctx, idx) => {
                const y = 70 + idx * 92;
                const isActive = ctx.id === state.activeContextId;
                return (
                  <g key={ctx.id}>
                    <path
                      d={`M 415 210 C 465 210, 470 ${y}, 515 ${y}`}
                      fill="none"
                      stroke={isActive ? '#0F766E' : '#D6D3D1'}
                      strokeWidth={isActive ? '2.5' : '1.5'}
                      className={isActive ? 'animate-flow' : undefined}
                    />
                    <path
                      d={`M 665 ${y} L 710 ${y}`}
                      fill="none"
                      stroke={isActive ? '#0D9488' : '#D6D3D1'}
                      strokeWidth={isActive ? '2' : '1.5'}
                      className={isActive ? 'animate-flow' : undefined}
                    />
                  </g>
                );
              })}

              <g>
                <rect x="20" y="172" width="135" height="76" rx="10" fill="#FAFAF9" stroke="#D6D3D1" strokeWidth="1.5" />
                <text x="87" y="203" textAnchor="middle" className="fill-stone-900 text-[12px] font-semibold">
                  User Request
                </text>
                <text x="87" y="222" textAnchor="middle" className="fill-stone-500 text-[10px]">
                  {state.turns.filter((t) => t.role === 'user').length} turns processed
                </text>
              </g>

              <g>
                <rect x="255" y="160" width="160" height="100" rx="10" fill="#F0FDFA" stroke="#0F766E" strokeWidth="2" />
                <text x="335" y="194" textAnchor="middle" className="fill-[#0f1e1c] text-[12px] font-bold">
                  AI Controller
                </text>
                <text x="335" y="213" textAnchor="middle" className="fill-teal-700 text-[10px]">
                  7-Action Router &amp; Guard
                </text>
                <text x="335" y="232" textAnchor="middle" className="fill-stone-600 text-[10px]">
                  {state.corrections.length} learned lessons
                </text>
              </g>

              {visibleContexts.map((ctx, idx) => {
                const y = 38 + idx * 92;
                const isActive = ctx.id === state.activeContextId;
                const memCount = state.memories.filter(
                  (m) => m.contextId === ctx.id && m.tier !== MemoryTier.DISPOSABLE
                ).length;

                return (
                  <g
                    key={ctx.id}
                    onClick={() => setSelectedContext(ctx)}
                    className="cursor-pointer"
                  >
                    <rect
                      x="515"
                      y={y}
                      width="150"
                      height="64"
                      rx="8"
                      fill={isActive ? '#F0FDFA' : '#FFFFFF'}
                      stroke={isActive ? '#0F766E' : '#D6D3D1'}
                      strokeWidth={isActive ? '2' : '1.5'}
                    />
                    <text x="527" y={y + 24} className="fill-[#0f1e1c] text-[11px] font-semibold">
                      {ctx.name.slice(0, 21)}
                    </text>
                    <text x="527" y={y + 42} className="fill-stone-500 text-[10px]">
                      {ctx.status === ContextStatus.ACTIVE ? 'ACTIVE' : 'ARCHIVED'} · {memCount} mem
                    </text>

                    <rect
                      x="710"
                      y={y + 6}
                      width="95"
                      height="52"
                      rx="8"
                      fill={isActive ? '#0F1E1C' : '#FAFAF9'}
                      stroke={isActive ? '#0F1E1C' : '#D6D3D1'}
                      strokeWidth="1.5"
                    />
                    <text x="757" y={y + 29} textAnchor="middle" className={`${isActive ? 'fill-white' : 'fill-stone-900'} text-[10px] font-semibold`}>
                      Hindsight
                    </text>
                    <text x="757" y={y + 44} textAnchor="middle" className={`${isActive ? 'fill-teal-300' : 'fill-stone-500'} text-[9px]`}>
                      Bank #{idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-stone-200 bg-white p-5 space-y-4">
          <h2 className="font-display text-sm font-semibold text-[#0f1e1c]">
            Selected Context Node
          </h2>
          {selectedContext ? (
            <>
              <div>
                <div className="text-base font-semibold text-[#0f1e1c]">{selectedContext.name}</div>
                <div className="mt-1 font-mono text-xs text-stone-500">
                  {selectedContext.domain} · {selectedContext.status}
                </div>
              </div>
              <p className="text-xs leading-relaxed text-stone-600">{selectedContext.objective}</p>
              <div className="border-t border-stone-100 pt-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">Hindsight Bank ID</span>
                  <span className="font-mono text-stone-800 truncate max-w-[170px]">
                    {selectedContext.bankId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Retained Memories</span>
                  <span className="font-mono text-[#0f1e1c] tabular-nums">
                    {state.memories.filter((m) => m.contextId === selectedContext.id && m.tier !== MemoryTier.DISPOSABLE).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Disposable Filtered</span>
                  <span className="font-mono text-[#0f1e1c] tabular-nums">
                    {state.memories.filter((m) => m.contextId === selectedContext.id && m.tier === MemoryTier.DISPOSABLE).length}
                  </span>
                </div>
              </div>
              {selectedContext.id !== state.activeContextId && (
                <button
                  type="button"
                  onClick={() => onActivateContext(selectedContext.id)}
                  className="w-full rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  Restore &amp; Activate Context
                </button>
              )}
            </>
          ) : (
            <p className="text-xs text-stone-500">Click any context node in the graph to inspect it.</p>
          )}
        </div>
      </div>
    </div>
  );
}
