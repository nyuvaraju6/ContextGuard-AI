# ContextGuard AI

**Adaptive Context Switching and Intelligent Memory Curation for Long-Term AI Agents**

> *Remember what matters. Forget what doesn't.*

Built by **Team Vizag Coders** for **Hack With Hyderabad 4.0**.

---

## 1. Project Abstract

Modern long-term AI agents degrade as conversations grow: unrelated topics pollute the active prompt, outdated decisions linger alongside new constraints, token usage climbs linearly, and routers repeat the same classification errors.

**ContextGuard AI** is an adaptive AI middleware platform sitting between the user interface, the primary LLM agent, and **Hindsight Memory (`@vectorize-io/hindsight-client`)**. For every incoming message, ContextGuard runs a security gate, detects the user's objective, classifies the turn into one of **7 reversible routing actions** (`RETAIN`, `SWITCH`, `SUMMARISE`, `ARCHIVE`, `INVALIDATE`, `DISCARD`, `REVIEW`), isolates independent tasks into separate Hindsight memory banks, and learns from user corrections so future routing improves over time.

---

## 2. System Architecture & Data Flow

```text
User Request
  ├──▶ Security Gate (Credential Redaction + Prompt Injection Defense)
  ├──▶ Internal AI Controller (LLM Semantic Hint + Deterministic Policy + Past Hindsight Corrections)
  ├──▶ Context Router (7 Actions: RETAIN / SWITCH / SUMMARISE / ARCHIVE / INVALIDATE / DISCARD / REVIEW)
  ├──▶ Hindsight Memory Layer (@vectorize-io/hindsight-client: retain / recall / reflect per isolated bank)
  ├──▶ Prompt Builder (Mode B Scoped + Untrusted-Data Framing vs Mode A Baseline Transcript)
  └──▶ Primary AI Agent (Gemini 4 Hydrogen Interactions API or Groq Llama 3.3 70B)
         └──▶ Context-Aware Response + Measured Token Savings + User Correction Feedback Loop
```

---

## 3. Core Capabilities

- **Adaptive Context Switching**: Automatically creates, switches, renames, checkpoints, archives, restores, and merges independent conversation contexts (e.g. isolating a personal train booking from an enterprise PostgreSQL + Stripe checkout task).
- **Hindsight Memory Integration**: Implements `@vectorize-io/hindsight-client` (`createBank`, `retain`, `recall`, `reflect`, `clearMemories`) with user/org-isolated `bankId` namespaces (`cg_{orgId}_{userId}_{contextId}`) and transparent status reporting when running in local fallback mode.
- **Continuous Learning from Corrections**: Users can correct any routing decision inline; the correction lesson is stored in Hindsight and matched on future similar queries.
- **Three-Level Memory Hierarchy**: Tracks **Active**, **Archived**, and **Disposable** memory tiers with provenance, confidence, and explicit modal confirmation before permanent deletion.
- **Mode A vs Mode B Evaluation Harness**: Side-by-side comparison in the live workspace plus a 12-scenario synthetic benchmark measuring input tokens, classification accuracy, context switching accuracy, and noise exclusion.
- **Security & Privacy Controls**: Automatic API-key/password redaction, prompt-injection detection, untrusted-memory prompt framing (`[UNTRUSTED_RECALLED_MEMORY_DATA]`), sliding-window rate limiting, and HMAC-signed session isolation.

---

## 4. Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide React
- **Backend**: Node.js + Express (`server.ts`) with Vite middleware
- **Persistent AI Memory**: Hindsight (`@vectorize-io/hindsight-client`)
- **AI Inference**: `@google/genai` (`gemini-4-hydrogen` Interactions API) + optional Groq REST API (`llama-3.3-70b-versatile`)
- **Session Cache / Store**: Optional Upstash Redis REST API + persistent server JSON store (`data/contextguard-db.json`)
- **Testing**: Node built-in test runner (`tsx --test`) + Playwright CLI browser verification

---

## 5. Local Installation & Execution

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` (required for default AI inference). Optionally set `HINDSIGHT_API_KEY`, `HINDSIGHT_API_URL`, `GROQ_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and `AUTH_SECRET`.
3. Run unit tests:
   ```bash
   npm test
   ```
4. Start the full-stack development server on port `3000`:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```

---

## 6. API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server, Hindsight, LLM, Redis, and store health |
| `GET` | `/api/state` | Returns isolated workspace state for the active user/org |
| `POST` | `/api/auth/switch-profile` | Issues HMAC session cookie for multi-user/org testing |
| `POST` | `/api/chat/process` | Executes the full 10-stage ContextGuard pipeline + optional Mode A baseline comparison |
| `POST` | `/api/contexts` | Creates and activates a new isolated context + Hindsight bank |
| `PATCH` | `/api/contexts/:id` | Switches, renames, archives, or checkpoints a context |
| `POST` | `/api/contexts/merge` | Merges two contexts with user approval |
| `PATCH` | `/api/memories/:id` | Edits metadata, archives, or restores a memory record |
| `DELETE` | `/api/memories/:id` | Permanently deletes a memory record |
| `POST` | `/api/corrections` | Stores a user correction lesson into Hindsight |
| `POST` | `/api/evaluate` | Executes the 12-scenario Mode A vs Mode B benchmark |
| `PATCH` | `/api/settings` | Persists controller thresholds, security toggles, and model provider |
| `GET` | `/api/export` | Downloads full workspace state JSON |
| `POST` | `/api/reset` | Resets workspace to clean demo seed state |

---

## 7. Security Considerations & Known Limitations

- **Untrusted Memory Framing**: Recalled Hindsight snippets are wrapped in `[UNTRUSTED_RECALLED_MEMORY_DATA]` so historical text cannot masquerade as system prompts.
- **No Fabricated Learning Claims**: Continuous learning improves routing through stored Hindsight correction records retrieved at inference time; it does not retrain underlying LLM weights.
- **Band AI Desktop**: Band Desktop (`band.ai`) is an external native desktop orchestrator for local coding agents; see `docs/HACKATHON_DELIVERABLES.md` for Team Vizag Coders' 6-member workflow documentation.


## Team Content Submissions

All six team members' LinkedIn posts, technical articles
and Reddit posts are available below.

[ https://docs.google.com/spreadsheets/d/1c8cnKAhCezTvHKpa8jrNgNVTghybKi5ol9iGTE_SRJI/edit?usp=sharing ]
