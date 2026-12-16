import { ArrowRight, Check, Database, GitBranch, Layers, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

interface LandingViewProps {
  onOpenConsole: (initialTab?: 'dashboard' | 'workspace') => void;
}

const PIPELINE_STAGES = [
  {
    num: '01',
    title: 'Objective Detection & Security Guard',
    desc: 'Inspects incoming messages for domain intent, PII/credential leaks, and prompt-injection patterns before touching persistent memory.',
  },
  {
    num: '02',
    title: 'Internal AI Controller & Learning',
    desc: 'Scores semantic relevance, novelty, importance, and past Hindsight user corrections to pick one of 7 reversible routing actions.',
  },
  {
    num: '03',
    title: 'Adaptive Context Switching',
    desc: 'Routes unrelated requests (such as travel bookings during software engineering) into isolated memory banks without cross-topic pollution.',
  },
  {
    num: '04',
    title: 'Hindsight Retain, Recall & Reflect',
    desc: 'Retains validated architectural facts, recalls strictly scoped context memories, and synthesizes lessons across sessions.',
  },
];

const DEMO_PREVIEW_SCENARIOS = [
  {
    id: 'sw',
    label: 'Software Build',
    prompt: 'Use PostgreSQL ACID transactions and Stripe webhooks for checkout settlement.',
    action: 'RETAIN',
    context: 'Enterprise E-Commerce Platform',
    saved: '0 tokens wasted · Fact stored in active bank',
  },
  {
    id: 'switch',
    label: 'Unrelated Detour',
    prompt: 'Book a Rajdhani Express train ticket from Hyderabad to Visakhapatnam.',
    action: 'SWITCH',
    context: 'Travel Planning & Reservations',
    saved: 'Isolated new context · Checkout memory protected',
  },
  {
    id: 'resume',
    label: 'Task Resumption',
    prompt: 'Back to checkout: how do we handle dead-letter retries on webhook deadlocks?',
    action: 'RECALL + SWITCH',
    context: 'Enterprise E-Commerce Platform',
    saved: 'Recalled PostgreSQL + Stripe · Excluded train noise',
  },
];

export function LandingView({ onOpenConsole }: LandingViewProps) {
  const [selectedScenario, setSelectedScenario] = useState(DEMO_PREVIEW_SCENARIOS[0]);

  return (
    <div className="min-h-screen bg-[#f4f6f5] text-[#111c1a]">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#0f1e1c] whitespace-nowrap shrink-0"
          >
            ContextGuard AI
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
            <a href="#problem" className="hover:text-[#0f1e1c] transition-colors whitespace-nowrap shrink-0">
              Problem
            </a>
            <a href="#architecture" className="hover:text-[#0f1e1c] transition-colors whitespace-nowrap shrink-0">
              Architecture
            </a>
            <a href="#demo-preview" className="hover:text-[#0f1e1c] transition-colors whitespace-nowrap shrink-0">
              Live Router
            </a>
            <a href="#integrations" className="hover:text-[#0f1e1c] transition-colors whitespace-nowrap shrink-0">
              Stack
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onOpenConsole('workspace')}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto max-w-7xl px-6 pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500">
                <span>Hack With Hyderabad 4.0</span>
                <span aria-hidden="true">·</span>
                <span>Team Vizag Coders</span>
                <span aria-hidden="true">·</span>
                <span>Hindsight Memory Middleware</span>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-[#0f1e1c] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                Remember what matters. Forget what doesn&apos;t.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600">
                ContextGuard AI sits between your user interface, primary AI agent, and Hindsight
                memory banks. It classifies every turn, isolates unrelated tasks into independent
                contexts, eliminates prompt pollution, and improves routing from user corrections.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenConsole('workspace')}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Launch Context Workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenConsole('dashboard')}
                  className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View Operations Dashboard
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-stone-200 bg-white">
                <img
                  src="/src/assets/images/hero_context_router_1797434008281.jpg"
                  alt="ContextGuard AI isometric adaptive routing streams separating active tasks from filtered noise"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white p-5">
              <div className="font-mono text-xs text-stone-500">Routing Actions</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#0f1e1c] tabular-nums">7 Reversible</div>
              <div className="mt-1 text-xs text-stone-600">Retain, Switch, Summarise, Archive, Invalidate, Discard, Review</div>
            </div>
            <div className="bg-white p-5">
              <div className="font-mono text-xs text-stone-500">Hindsight Core</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#0f1e1c]">Retain · Recall · Reflect</div>
              <div className="mt-1 text-xs text-stone-600">Isolated per-user and per-org memory banks</div>
            </div>
            <div className="bg-white p-5">
              <div className="font-mono text-xs text-stone-500">Memory Architecture</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#0f1e1c] tabular-nums">3 Tiers</div>
              <div className="mt-1 text-xs text-stone-600">Active, Archived, and Disposable noise isolation</div>
            </div>
            <div className="bg-white p-5">
              <div className="font-mono text-xs text-stone-500">Evaluation Harness</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#0f1e1c]">Mode A vs Mode B</div>
              <div className="mt-1 text-xs text-stone-600">Live token, latency, and accuracy comparison</div>
            </div>
          </div>
        </section>

        <section id="problem" className="border-t border-stone-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c] sm:text-3xl text-balance">
                Why conventional long-term AI agents degrade over time
              </h2>
              <p className="mt-3 text-base text-stone-600">
                Appending every prompt into one flat transcript causes token bloat, cross-topic
                hallucinations, and uncurated memory drift.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="border-t border-stone-200 pt-5">
                <h3 className="font-display text-base font-semibold text-[#0f1e1c]">
                  Cross-Topic Context Pollution
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Asking about train schedules mid-sprint leaks travel details into engineering
                  prompts, distracting attention and inflating input token cost.
                </p>
              </div>
              <div className="border-t border-stone-200 pt-5">
                <h3 className="font-display text-base font-semibold text-[#0f1e1c]">
                  Stale &amp; Contradictory Facts
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Naive vector retrieval returns deprecated requirements alongside current specs
                  unless superseded constraints are explicitly invalidated.
                </p>
              </div>
              <div className="border-t border-stone-200 pt-5">
                <h3 className="font-display text-base font-semibold text-[#0f1e1c]">
                  No Feedback Loop on Mistakes
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Stateless routers repeat the same misclassifications. ContextGuard retains user
                  corrections in Hindsight so future routing adapts immediately.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="architecture" className="border-t border-stone-200 bg-[#f4f6f5] py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c] sm:text-3xl text-balance">
                  Intelligent network routing for conversational memory
                </h2>
                <p className="mt-3 text-base text-stone-600">
                  Every incoming request passes through a deterministic security gate, AI semantic
                  controller, and Hindsight memory layer before reaching the primary agent.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {PIPELINE_STAGES.map((stage) => (
                    <div key={stage.num} className="rounded-xl border border-stone-200 bg-white p-5">
                      <div className="font-mono text-xs font-medium text-teal-700">
                        {stage.num}. {stage.title}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-stone-600">{stage.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                  <img
                    src="/src/assets/images/architecture_memory_vault_1797434009364.jpg"
                    alt="Three-tiered memory vaults for Active, Archived, and Disposable data"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="p-5 border-t border-stone-200">
                    <h3 className="font-display text-sm font-semibold text-[#0f1e1c]">
                      Three-Level Memory Hierarchy
                    </h3>
                    <div className="mt-2 space-y-1.5 text-xs text-stone-600">
                      <div>Active Memory — Scoped strictly to the current objective</div>
                      <div>Archived Memory — Preserved in isolated context banks for recall</div>
                      <div>Disposable Tier — Noise, duplicates, and invalidated entries</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="demo-preview" className="border-t border-stone-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0f1e1c] sm:text-3xl">
                  Interactive Routing Preview
                </h2>
                <p className="mt-2 text-base text-stone-600">
                  Inspect how ContextGuard isolates unrelated topics and preserves technical state.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenConsole('workspace')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f1e1c] px-4 py-2 text-sm font-medium text-white hover:bg-[#19302d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Run Full 60s Live Demo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 rounded-xl border border-stone-200 bg-[#f4f6f5] p-6">
              <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
                {DEMO_PREVIEW_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedScenario(sc)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedScenario.id === sc.id
                        ? 'bg-teal-700 text-white'
                        : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-lg border border-stone-200 bg-white p-4">
                  <div className="font-mono text-xs text-stone-500">Incoming Request</div>
                  <p className="mt-2 text-sm font-medium text-[#0f1e1c]">
                    &ldquo;{selectedScenario.prompt}&rdquo;
                  </p>
                </div>
                <div className="rounded-lg border border-stone-200 bg-white p-4">
                  <div className="font-mono text-xs text-stone-500">Controller Decision</div>
                  <div className="mt-2 font-mono text-base font-semibold text-teal-700">
                    {selectedScenario.action}
                  </div>
                  <div className="mt-1 text-xs text-stone-600">
                    Target: {selectedScenario.context}
                  </div>
                </div>
                <div className="rounded-lg border border-stone-200 bg-white p-4">
                  <div className="font-mono text-xs text-stone-500">Memory &amp; Token Outcome</div>
                  <div className="mt-2 flex items-start gap-2 text-sm font-medium text-teal-800">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{selectedScenario.saved}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="integrations" className="border-t border-stone-200 bg-[#f4f6f5] py-14">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="font-display text-xl font-bold text-[#0f1e1c]">
              Production Infrastructure &amp; SDK Integrations
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0f1e1c]">
                  <Database className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>Hindsight Memory</span>
                </div>
                <p className="mt-1.5 text-xs text-stone-600">
                  @vectorize-io/hindsight-client SDK with isolated Retain, Recall, and Reflect banks.
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0f1e1c]">
                  <Layers className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>Gemini &amp; Groq Inference</span>
                </div>
                <p className="mt-1.5 text-xs text-stone-600">
                  Server-side Gemini Interactions API plus Groq Llama 3.3 70B support.
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0f1e1c]">
                  <GitBranch className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>Upstash Redis &amp; Store</span>
                </div>
                <p className="mt-1.5 text-xs text-stone-600">
                  Fast active-context session caching and user/org-isolated persistence.
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0f1e1c]">
                  <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>Defense &amp; Isolation</span>
                </div>
                <p className="mt-1.5 text-xs text-stone-600">
                  Credential redaction, prompt-injection guardrails, and untrusted-memory framing.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <div>ContextGuard AI · Team Vizag Coders · Hack With Hyderabad 4.0</div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenConsole('dashboard')}
              className="hover:text-[#0f1e1c] transition-colors cursor-pointer"
            >
              Operations Console
            </button>
            <button
              type="button"
              onClick={() => onOpenConsole('workspace')}
              className="hover:text-[#0f1e1c] transition-colors cursor-pointer"
            >
              Interactive Workspace
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
