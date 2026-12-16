# ContextGuard AI — Hackathon Deliverables & Operations Guide

## 1. Hindsight Memory Integration Guide

ContextGuard AI integrates the official `@vectorize-io/hindsight-client` SDK in `server/hindsightAdapter.ts`:

- **Cloud Endpoint**: `https://api.hindsight.vectorize.io` (requires `HINDSIGHT_API_KEY`)
- **Self-Hosted Open-Source Endpoint**: `http://localhost:8888` (via `hindsightai/hindsight`)
- **Isolated Bank Naming**: `cg_{orgId}_{userId}_{contextId}` ensures strict user and organization isolation.
- **Core Operations Used**:
  1. `client.createBank(bankId, { name, mission })` — Provisions an isolated memory bank when a new context is created.
  2. `client.retain(bankId, content, { timestamp, metadata })` — Persists verified requirements, architectural constraints, and user correction lessons.
  3. `client.recall(bankId, query, { budget: 'mid' })` — Retrieves context-scoped memories before agent execution.
  4. `client.reflect(bankId, query)` — Synthesizes accumulated context knowledge when resuming an interrupted task.
  5. `client.clearMemories(bankId)` — Clears disposable/reset bank contents.

When `HINDSIGHT_API_KEY` is unset, `hindsightAdapter` transparently reports `mode: "local-fallback"` in `/api/health` and the Dashboard/Settings UI rather than masking fallback behavior.

---

## 2. Cloud Infrastructure & Account Setup Checklist

1. **Hindsight Cloud**: Create an API key at `https://ui.hindsight.vectorize.io/` and set `HINDSIGHT_API_KEY` and `HINDSIGHT_API_URL`.
2. **AI Inference**:
   - **Gemini API**: Automatically injected via `GEMINI_API_KEY` in AI Studio Secrets.
   - **Groq API**: Create a key at `https://console.groq.com/` and set `GROQ_API_KEY` (`llama-3.3-70b-versatile`).
3. **Upstash Redis**: Create a REST database at `https://console.upstash.com/` and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. **MongoDB Atlas** (optional external analytics cluster): Set `MONGODB_URI`.
5. **Vercel / Cloud Run Deployment**: Configure all server environment variables in project secrets (`npm run build && npm start`).

---

## 3. Team Vizag Coders — 6-Member Band AI Desktop Workflow

Team Vizag Coders coordinates parallel workstreams using **Band Desktop** (`https://www.band.ai/`) shared agent rooms and human-in-the-loop decision gateways:

| Member | Responsibility | Band Desktop Room & Role |
| :--- | :--- | :--- |
| Member 1 | System Architecture & Integration | `#arch-contracts` (`Architect`) |
| Member 2 | Frontend & UI/UX Development | `#ui-console` (`Frontend Developer`) |
| Member 3 | Backend & Cloud Infrastructure | `#api-infra` (`Backend Engineer`) |
| Member 4 | Hindsight Memory Integration | `#hindsight-banks` (`Memory Engineer`) |
| Member 5 | Internal AI Controller & Learning | `#controller-ml` (`Controller Engineer`) |
| Member 6 | Testing, Docs & Hackathon Demo | `#qa-demo` (`Test & Docs Lead`) |

*(Note: Band Desktop operates as a local native desktop orchestrator for coding agents and does not expose a public cloud REST API; evidence and screenshots should be captured directly from your local Band Desktop workspace during team sprints.)*

---

## 4. 60-Second Hackathon Demo Script

1. **0:00–0:10 (Problem & Architecture)**: Show the Landing Page hero and highlight why conventional chatbots suffer from cross-topic pollution.
2. **0:10–0:25 (Steps 1–2 — Software Build)**: Open Workspace, run Demo Step 1 & 2 (`PostgreSQL ACID + Stripe webhooks + Upstash Redis`). Show `RETAIN` classification and Hindsight bank storage.
3. **0:25–0:35 (Step 3 — Topic Switch)**: Run Step 3 (`Rajdhani train reservation`). Show automatic `SWITCH` into isolated `Travel Planning & Reservations`.
4. **0:35–0:45 (Step 4 — Seamless Resume & Mode A vs B)**: Run Step 4 (`Back to checkout: dead-letter retries`). Point out Hindsight recalling PostgreSQL/Stripe while **excluding** train noise, plus measured token reduction vs Mode A Baseline.
5. **0:45–0:60 (Steps 5–6 — Continuous Learning & Benchmark)**: Submit a user correction (`Correct Classification`), show it stored in Hindsight, run Step 6 to prove improved routing on the follow-up query, and open Analytics & Eval to show real measured benchmark accuracy.

---

## 5. Presentation Outline & Team Content Templates

### Pitch Deck Outline (7 Slides)
1. **Title & Tagline**: ContextGuard AI — *Remember what matters. Forget what doesn't.*
2. **The Problem**: Token bloat, context mixing, stale facts, and zero learning in long-running agents.
3. **The Solution**: Network-style AI Context Router + Hindsight Memory middleware.
4. **Architecture**: Security Gate → 7-Action Controller → Hindsight Retain/Recall/Reflect → Scoped Agent.
5. **Live Demo Highlights**: Enterprise E-Commerce vs Travel detour + Correction feedback loop.
6. **Measured Evaluation**: Real Mode A vs Mode B token savings & 12-scenario synthetic benchmark.
7. **Roadmap & Impact**: Multi-tenant SaaS middleware for coding, support, and enterprise ops agents.

### Team Social & Article Template (Customizable per Member)
- **LinkedIn / X Post Template**:
  > Excited to share **ContextGuard AI**, built with Team Vizag Coders for Hack With Hyderabad 4.0! Instead of cramming every message into one noisy prompt, ContextGuard acts like a network router for AI memory—classifying intent, switching isolated Hindsight memory banks automatically, and learning from user corrections. #HackWithHyderabad #Hindsight #AIAgents #VizagCoders
- **60-Second Video Script Template (Per Member Role)**:
  > "Hi, I'm [Name] from Team Vizag Coders, and I led [Module/Responsibility] on ContextGuard AI. [1-sentence problem]. In our implementation, [specific mechanism: e.g., Hindsight Retain/Recall/Reflect / 7-action routing / Mode A vs B benchmark] ensures [measurable benefit]. Let's watch it route a live topic switch and learn from user feedback."
