import { Download, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { UserSettings, WorkspaceState } from '../types/contextguard';

interface SettingsDocsViewProps {
  state: WorkspaceState;
  onUpdateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  onResetWorkspace: () => Promise<void>;
}

const TEAM_ALLOCATION = [
  { role: '01. System Architecture & Integration', owner: 'Lead Architect', scope: 'End-to-end middleware pipeline, contracts, and cloud wiring' },
  { role: '02. Frontend & UI/UX Development', owner: 'Frontend Engineer', scope: 'Operations dashboard, Workspace, Memory Explorer, SVG Network Graph' },
  { role: '03. Backend & Cloud Infrastructure', owner: 'Cloud Engineer', scope: 'Express API routes, Upstash Redis caching, MongoDB Atlas & Vercel setup' },
  { role: '04. Hindsight Memory Integration', owner: 'Memory Engineer', scope: 'Hindsight Retain, Recall, Reflect banks and user/org isolation' },
  { role: '05. Internal AI Controller & Learning', owner: 'ML / AI Engineer', scope: '7-action classifier, security filters, and Hindsight correction feedback loop' },
  { role: '06. Testing, Docs & Hackathon Demo', owner: 'QA & Product Lead', scope: 'Unit tests, synthetic evaluation harness, Band AI coordination & pitch' },
];

export function SettingsDocsView({
  state,
  onUpdateSettings,
  onResetWorkspace,
}: SettingsDocsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [saving, setSaving] = useState(false);

  async function patch(updates: Partial<UserSettings>) {
    setSaving(true);
    try {
      await onUpdateSettings(updates);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c]">
          Settings, Governance &amp; Team Architecture
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Configure controller thresholds, security defenses, AI model routing, data exports, and hackathon documentation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controller & Security Settings */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-stone-200 bg-white p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0f1e1c]">
                Controller &amp; Memory Preferences
              </h2>
              {saving && <span className="font-mono text-xs text-teal-700">Saving...</span>}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-stone-700">
                <label htmlFor="relevance-threshold-range">
                  Context Switch Relevance Threshold
                </label>
                <span className="font-mono tabular-nums text-teal-700">
                  {state.settings.relevanceThreshold.toFixed(2)}
                </span>
              </div>
              <input
                id="relevance-threshold-range"
                type="range"
                min={0.15}
                max={0.75}
                step={0.05}
                value={state.settings.relevanceThreshold}
                onChange={(e) => patch({ relevanceThreshold: Number(e.target.value) })}
                className="mt-2 w-full accent-teal-700 cursor-pointer"
              />
              <p className="mt-1 text-xs text-stone-500">
                Higher thresholds trigger stricter context isolation when topic similarity drops.
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-stone-100 pt-4">
              <div>
                <div className="text-sm font-medium text-[#0f1e1c]">Automatic Context Switching</div>
                <div className="text-xs text-stone-500">
                  Route unrelated user turns into isolated Hindsight memory banks automatically.
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Automatic Context Switching"
                checked={state.settings.autoContextSwitching}
                onChange={(e) => patch({ autoContextSwitching: e.target.checked })}
                className="h-4 w-4 accent-teal-700 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between border-t border-stone-100 pt-4">
              <div>
                <div className="text-sm font-medium text-[#0f1e1c]">Redact Sensitive Credentials</div>
                <div className="text-xs text-stone-500">
                  Detect and mask API keys, Bearer tokens, and inline passwords before storage.
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Redact Sensitive Credentials"
                checked={state.settings.redactSensitiveData}
                onChange={(e) => patch({ redactSensitiveData: e.target.checked })}
                className="h-4 w-4 accent-teal-700 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between border-t border-stone-100 pt-4">
              <div>
                <div className="text-sm font-medium text-[#0f1e1c]">Block Prompt Injection &amp; Memory Poisoning</div>
                <div className="text-xs text-stone-500">
                  Exclude override attempts from persistent memory and frame recalled facts as untrusted data.
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Block Prompt Injection"
                checked={state.settings.blockPromptInjection}
                onChange={(e) => patch({ blockPromptInjection: e.target.checked })}
                className="h-4 w-4 accent-teal-700 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-stone-100 pt-4 sm:grid-cols-2">
              <div>
                <label htmlFor="retention-policy-select" className="block text-xs font-medium text-stone-700">
                  Memory Retention Policy
                </label>
                <select
                  id="retention-policy-select"
                  value={state.settings.memoryRetentionPolicy}
                  onChange={(e) =>
                    patch({
                      memoryRetentionPolicy: e.target.value as UserSettings['memoryRetentionPolicy'],
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-800 focus:border-teal-700 focus:outline-none"
                >
                  <option value="balanced">Balanced (Recommended)</option>
                  <option value="strict_curation">Strict Curation</option>
                  <option value="comprehensive">Comprehensive Archive</option>
                </select>
              </div>

              <div>
                <label htmlFor="ai-provider-select" className="block text-xs font-medium text-stone-700">
                  AI Inference Provider
                </label>
                <select
                  id="ai-provider-select"
                  value={state.settings.preferredProvider}
                  onChange={(e) =>
                    patch({
                      preferredProvider: e.target.value as UserSettings['preferredProvider'],
                      preferredModel:
                        e.target.value === 'groq' ? 'llama-3.3-70b-versatile' : 'gemini-4-hydrogen',
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-800 focus:border-teal-700 focus:outline-none"
                >
                  <option value="gemini">Gemini 4 Hydrogen (Server Default)</option>
                  <option value="groq" disabled={!state.health.llm.groqConfigured}>
                    Groq Llama 3.3 70B {state.health.llm.groqConfigured ? '(Ready)' : '(Set GROQ_API_KEY)'}
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Data Export & Reset */}
          <div className="rounded-xl border border-stone-200 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#0f1e1c]">
                Data Portability &amp; Workspace Reset
              </h3>
              <p className="mt-1 text-xs text-stone-600">
                Export all contexts, Hindsight memories, and audit logs as JSON or reset demo state.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/export"
                download
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-800 hover:bg-stone-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export JSON
              </a>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Workspace
              </button>
            </div>
          </div>
        </div>

        {/* Cloud Connection Status & Band AI Team Plan */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-stone-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-semibold text-[#0f1e1c]">
              Infrastructure Connection Diagnostics
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <span className="text-stone-600">Hindsight Memory SDK</span>
                <span className="font-mono font-medium text-[#0f1e1c]">
                  {state.health.hindsight.mode}
                </span>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <span className="text-stone-600">Gemini Server API</span>
                <span className="font-mono font-medium text-[#0f1e1c]">
                  {state.health.llm.geminiConfigured ? 'Configured' : 'Missing Key'}
                </span>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <span className="text-stone-600">Groq LPU API</span>
                <span className="font-mono font-medium text-[#0f1e1c]">
                  {state.health.llm.groqConfigured ? 'Configured' : 'Optional (Unset)'}
                </span>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <span className="text-stone-600">Upstash Redis Cache</span>
                <span className="font-mono font-medium text-[#0f1e1c]">
                  {state.health.redis.mode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Primary Store</span>
                <span className="font-mono font-medium text-[#0f1e1c]">
                  {state.health.database.mode}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-[#0f1e1c]">
              Team Vizag Coders · Band AI Desktop Workflow
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              Six-member task allocation coordinated via Band Desktop shared agent rooms, decision gateways, and persistent role identities.
            </p>
            <div className="mt-4 divide-y divide-stone-100">
              {TEAM_ALLOCATION.map((member) => (
                <div key={member.role} className="py-2.5 text-xs">
                  <div className="font-semibold text-[#0f1e1c]">{member.role}</div>
                  <div className="text-stone-600">{member.scope}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1e1c]/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
            className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-6"
          >
            <h3 id="reset-dialog-title" className="font-display text-base font-semibold text-[#0f1e1c]">
              Reset Workspace Data?
            </h3>
            <p className="mt-2 text-xs text-stone-600">
              This will restore the initial seeded contexts and memories for {state.currentUser.name}.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onResetWorkspace();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
