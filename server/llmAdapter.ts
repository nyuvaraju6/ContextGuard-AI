import { GoogleGenAI } from '@google/genai';
import { ModelProvider, RoutingAction } from '../src/types/contextguard';

let cachedAiClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getAiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!cachedAiClient || cachedApiKey !== apiKey) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedApiKey = apiKey;
  }
  return cachedAiClient;
}

export interface LlmRoutingHint {
  action: RoutingAction;
  detectedObjective: string;
  detectedDomain: string;
  targetContextName: string;
  semanticRelevance: number;
  importance: number;
  novelty: number;
  futureUsefulness: number;
  validity: number;
  confidence: number;
  rationale: string;
}

export function getLlmAvailability() {
  return {
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    groqConfigured: Boolean(process.env.GROQ_API_KEY),
  };
}

function isTransientUpstreamError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /\b(503|504|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|timed? out|aborted)\b/i.test(msg);
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callGroqChat(
  model: string,
  systemInstruction: string,
  prompt: string,
  jsonMode = false
): Promise<{ text: string; inputTokens?: number; outputTokens?: number }> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured on the server.');
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt },
      ],
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Groq API error (${res.status}): ${body}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };

  return {
    text: data.choices?.[0]?.message?.content?.trim() || '',
    inputTokens: data.usage?.prompt_tokens,
    outputTokens: data.usage?.completion_tokens,
  };
}

export async function classifyWithLlm(params: {
  provider: ModelProvider;
  model: string;
  userInput: string;
  activeContextName: string;
  activeContextObjective: string;
  availableContexts: Array<{ name: string; domain: string; objective: string }>;
  pastCorrectionsSummary: string;
}): Promise<LlmRoutingHint | null> {
  const avail = getLlmAvailability();
  const useGroq = params.provider === 'groq' && avail.groqConfigured;

  if (!useGroq && !avail.geminiConfigured) {
    return null;
  }

  const systemInstruction = `You are the ContextGuard AI Internal Context Controller.
Classify the user's message into one of 7 routing actions:
RETAIN, SWITCH, SUMMARISE, ARCHIVE, INVALIDATE, DISCARD, REVIEW.
Available contexts: ${JSON.stringify(params.availableContexts)}
Past user corrections learned from Hindsight: ${params.pastCorrectionsSummary || 'None'}
Return strict JSON matching the schema.`;

  const prompt = `Active Context: "${params.activeContextName}" (Objective: "${params.activeContextObjective}").
Incoming user message: "${params.userInput}"
Evaluate semantic relevance, importance, novelty, future usefulness, validity, confidence (0 to 1), and recommended action.`;

  try {
    if (useGroq) {
      const res = await callGroqChat(
        'llama-3.3-70b-versatile',
        `${systemInstruction}\nOutput JSON keys: action, detectedObjective, detectedDomain, targetContextName, semanticRelevance, importance, novelty, futureUsefulness, validity, confidence, rationale.`,
        prompt,
        true
      );
      return JSON.parse(res.text) as LlmRoutingHint;
    }

    const interaction = await withTimeout(
      getAiClient().interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              action: {
                type: 'string',
                enum: ['RETAIN', 'SWITCH', 'SUMMARISE', 'ARCHIVE', 'INVALIDATE', 'DISCARD', 'REVIEW'],
              },
              detectedObjective: { type: 'string' },
              detectedDomain: { type: 'string' },
              targetContextName: { type: 'string' },
              semanticRelevance: { type: 'number' },
              importance: { type: 'number' },
              novelty: { type: 'number' },
              futureUsefulness: { type: 'number' },
              validity: { type: 'number' },
              confidence: { type: 'number' },
              rationale: { type: 'string' },
            },
            required: [
              'action',
              'detectedObjective',
              'detectedDomain',
              'targetContextName',
              'semanticRelevance',
              'importance',
              'confidence',
              'rationale',
            ],
          },
        },
      }),
      3500,
      'Controller classification'
    );

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) return null;
    return JSON.parse(jsonText) as LlmRoutingHint;
  } catch (err) {
    console.warn('LLM classification fallback to deterministic controller:', err instanceof Error ? err.message : err);
    return null;
  }
}

let hydrogenCooldownUntil = 0;

export async function generateAgentResponse(params: {
  provider: ModelProvider;
  model: string;
  systemInstruction: string;
  prompt: string;
}): Promise<{ text: string; modelUsed: string; latencyMs: number }> {
  const start = Date.now();
  const avail = getLlmAvailability();
  const useGroq = params.provider === 'groq' && avail.groqConfigured;

  if (useGroq) {
    const modelName = params.model || 'llama-3.3-70b-versatile';
    const res = await callGroqChat(modelName, params.systemInstruction, params.prompt, false);
    return {
      text: res.text,
      modelUsed: `groq/${modelName}`,
      latencyMs: Date.now() - start,
    };
  }

  if (!avail.geminiConfigured) {
    throw new Error('No AI provider API key is configured. Please configure GEMINI_API_KEY or GROQ_API_KEY in server environment variables.');
  }

  if (Date.now() >= hydrogenCooldownUntil) {
    try {
      const interaction = await withTimeout(
        getAiClient().interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction: params.systemInstruction,
          input: params.prompt,
          store: false,
          generation_config: { thinking_level: 'low' },
        }),
        14000,
        'gemini-4-hydrogen'
      );

      return {
        text: interaction.output_text?.trim() || 'Unable to generate a response for this turn.',
        modelUsed: 'gemini-4-hydrogen',
        latencyMs: Date.now() - start,
      };
    } catch (err) {
      if (!isTransientUpstreamError(err)) {
        throw err;
      }
      hydrogenCooldownUntil = Date.now() + 60_000;
    }
  }

  // Transient 503/timeout fallback to gemini-3.5-flash-lite (and Groq if configured)
  try {
    const fallback = await withTimeout(
      getAiClient().interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction: params.systemInstruction,
        input: params.prompt,
        store: false,
        generation_config: { thinking_level: 'minimal' },
      }),
      15000,
      'gemini-3.5-flash-lite'
    );

    return {
      text: fallback.output_text?.trim() || 'Unable to generate a response for this turn.',
      modelUsed: 'gemini-3.5-flash-lite',
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    if (isTransientUpstreamError(err) && avail.groqConfigured) {
      try {
        const groqRes = await callGroqChat(
          'llama-3.3-70b-versatile',
          params.systemInstruction,
          params.prompt,
          false
        );
        return {
          text: groqRes.text || 'Unable to generate a response for this turn.',
          modelUsed: 'groq/llama-3.3-70b-versatile',
          latencyMs: Date.now() - start,
        };
      } catch {
        throw err;
      }
    }
    throw err;
  }
}
