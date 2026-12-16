import { Archive, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { MemoryItem, MemoryTier, RoutingAction, WorkspaceState } from '../types/contextguard';

interface MemoryExplorerViewProps {
  state: WorkspaceState;
  onUpdateMemory: (
    id: string,
    payload: { content?: string; tier?: MemoryTier; classification?: RoutingAction; tags?: string[] }
  ) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
}

export function MemoryExplorerView({
  state,
  onUpdateMemory,
  onDeleteMemory,
}: MemoryExplorerViewProps) {
  const [tierFilter, setTierFilter] = useState<'ALL' | MemoryTier>('ALL');
  const [contextFilter, setContextFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(state.memories[0]?.id || null);

  const [editContent, setEditContent] = useState('');
  const [editTags, setEditTags] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [confirmDeleteItem, setConfirmDeleteItem] = useState<MemoryItem | null>(null);

  const filtered = state.memories.filter((m) => {
    if (tierFilter !== 'ALL' && m.tier !== tierFilter) return false;
    if (contextFilter !== 'ALL' && m.contextId !== contextFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${m.content} ${m.objective} ${m.tags.join(' ')} ${m.provenance}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const selected = state.memories.find((m) => m.id === selectedId) || filtered[0] || null;
  const getContextName = (cid: string) =>
    state.contexts.find((c) => c.id === cid)?.name || cid;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c]">
          Memory Explorer
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Inspect, curate, restore, and delete Hindsight memory records across Active, Archived, and Disposable tiers.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone-100 p-1">
          {(['ALL', MemoryTier.ACTIVE, MemoryTier.ARCHIVED, MemoryTier.DISPOSABLE] as const).map(
            (tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  tierFilter === tier
                    ? 'bg-white text-[#0f1e1c] shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tier === 'ALL' ? 'All Tiers' : tier}
              </button>
            )
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Filter memories by context"
            value={contextFilter}
            onChange={(e) => setContextFilter(e.target.value)}
            className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-800"
          >
            <option value="ALL">All Contexts</option>
            {state.contexts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search memories"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memory text or tags..."
              className="w-full sm:w-64 rounded-lg border border-stone-200 bg-white pl-8 pr-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Memory Table */}
        <div className="lg:col-span-7 rounded-xl border border-stone-200 bg-white overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-stone-700">No memories match your filters.</p>
              <button
                type="button"
                onClick={() => {
                  setTierFilter('ALL');
                  setContextFilter('ALL');
                  setSearchQuery('');
                }}
                className="mt-3 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {filtered.map((mem) => {
                const isSelected = selected?.id === mem.id;
                return (
                  <button
                    key={mem.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(mem.id);
                      setIsEditing(false);
                    }}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-teal-50/70' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-stone-500">
                      <span>
                        {mem.tier} · {mem.classification} · {getContextName(mem.contextId)}
                      </span>
                      <span className="tabular-nums">
                        rel {mem.relevanceScore.toFixed(2)} · conf {mem.confidence.toFixed(2)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#0f1e1c] line-clamp-2">{mem.content}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Memory Detail Inspector */}
        <div className="lg:col-span-5">
          {selected ? (
            <div className="rounded-xl border border-stone-200 bg-white p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs text-stone-500">Memory ID: {selected.id}</div>
                  <h2 className="mt-0.5 font-display text-base font-semibold text-[#0f1e1c]">
                    {getContextName(selected.contextId)}
                  </h2>
                </div>
                <span className="font-mono text-xs font-semibold text-teal-700">
                  {selected.tier}
                </span>
              </div>

              {isEditing ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await onUpdateMemory(selected.id, {
                      content: editContent,
                      tags: editTags
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    });
                    setIsEditing(false);
                  }}
                  className="space-y-3"
                >
                  <textarea
                    rows={4}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 p-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    placeholder="Comma-separated tags"
                    className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                    >
                      Save Metadata
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-sm leading-relaxed text-stone-800">{selected.content}</p>
              )}

              <div className="border-t border-stone-100 pt-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">Provenance</span>
                  <span className="text-stone-800">{selected.provenance}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Objective</span>
                  <span className="text-stone-800 text-right max-w-[220px] truncate">
                    {selected.objective}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Tags</span>
                  <span className="font-mono text-stone-700">{selected.tags.join(', ') || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Hindsight Sync</span>
                  <span className="font-mono text-stone-800">
                    {selected.hindsightSynced ? 'Cloud Synced' : 'Local Store'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Updated</span>
                  <span className="font-mono text-stone-600 tabular-nums">
                    {new Date(selected.updatedAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="border-t border-stone-200 pt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditContent(selected.content);
                    setEditTags(selected.tags.join(', '));
                    setIsEditing(true);
                  }}
                  className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Edit Details
                </button>

                {selected.tier !== MemoryTier.ACTIVE && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMemory(selected.id, {
                        tier: MemoryTier.ACTIVE,
                        classification: RoutingAction.RETAIN,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Restore Active
                  </button>
                )}

                {selected.tier === MemoryTier.ACTIVE && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMemory(selected.id, {
                        tier: MemoryTier.ARCHIVED,
                        classification: RoutingAction.ARCHIVE,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    Archive
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setConfirmDeleteItem(selected)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-xs text-stone-500">
              Select a memory record to inspect metadata and provenance.
            </div>
          )}
        </div>
      </div>

      {/* Explicit Confirmation Modal before Permanent Deletion */}
      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1e1c]/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-memory-title"
            className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-6"
          >
            <h3 id="delete-memory-title" className="font-display text-base font-semibold text-[#0f1e1c]">
              Confirm Permanent Memory Deletion
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Are you sure you want to permanently remove this memory? Consider archiving it instead
              if you may need it later.
            </p>
            <div className="mt-3 rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs text-stone-800">
              {confirmDeleteItem.content}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteItem(null)}
                className="rounded-lg border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteMemory(confirmDeleteItem.id);
                  setConfirmDeleteItem(null);
                }}
                className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
