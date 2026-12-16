export enum RoutingAction {
  RETAIN = 'RETAIN',
  SWITCH = 'SWITCH',
  SUMMARISE = 'SUMMARISE',
  ARCHIVE = 'ARCHIVE',
  INVALIDATE = 'INVALIDATE',
  DISCARD = 'DISCARD',
  REVIEW = 'REVIEW',
}

export enum MemoryTier {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  DISPOSABLE = 'DISPOSABLE',
}

export enum ContextStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
}

export type ExecutionMode = 'CONTEXTGUARD' | 'BASELINE';

export type ModelProvider = 'gemini' | 'groq';

export interface UserProfile {
  userId: string;
  orgId: string;
  name: string;
  role: 'Architect' | 'Engineer' | 'Reviewer';
  orgName: string;
}

export interface TaskCheckpoint {
  id: string;
  label: string;
  createdAt: string;
  summary: string;
  memoryCount: number;
}

export interface ContextNode {
  id: string;
  userId: string;
  orgId: string;
  name: string;
  objective: string;
  domain: string;
  status: ContextStatus;
  bankId: string;
  keywords: string[];
  checkpoints: TaskCheckpoint[];
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export interface MemoryItem {
  id: string;
  contextId: string;
  userId: string;
  orgId: string;
  content: string;
  source: 'user_message' | 'agent_summary' | 'user_correction' | 'checkpoint' | 'hindsight_reflect';
  tier: MemoryTier;
  classification: RoutingAction;
  objective: string;
  relevanceScore: number;
  confidence: number;
  tags: string[];
  provenance: string;
  userCorrections: number;
  invalidatedReason?: string;
  hindsightSynced: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ControllerClassification {
  detectedObjective: string;
  detectedDomain: string;
  action: RoutingAction;
  targetContextId: string;
  targetContextName: string;
  switchedFromContextId?: string;
  scores: {
    semanticRelevance: number;
    importance: number;
    novelty: number;
    futureUsefulness: number;
    validity: number;
    sensitivity: number;
    confidence: number;
  };
  rationale: string;
  securityFlags: {
    sensitiveDetected: boolean;
    sensitiveFindings: string[];
    promptInjectionSuspected: boolean;
    injectionPatterns: string[];
  };
  appliedCorrectionId?: string;
  appliedCorrectionLesson?: string;
  requiresUserReview: boolean;
}

export interface ChatTurn {
  id: string;
  contextId: string;
  userId: string;
  orgId: string;
  role: 'user' | 'assistant';
  content: string;
  redactedContent?: string;
  mode: ExecutionMode;
  classification?: ControllerClassification;
  recalledMemoryIds: string[];
  recalledMemorySnippets?: Array<{
    id: string;
    content: string;
    relevanceScore: number;
    source: string;
  }>;
  metrics: {
    inputTokens: number;
    outputTokens: number;
    baselineInputTokens: number;
    tokensSaved: number;
    latencyMs: number;
    modelUsed: string;
  };
  baselineComparison?: {
    response: string;
    inputTokens: number;
    outputTokens: number;
    latencyMs: number;
    noiseIncludedCount: number;
  };
  timestamp: string;
}

export interface CorrectionRecord {
  id: string;
  userId: string;
  orgId: string;
  turnId: string;
  queryText: string;
  originalAction: RoutingAction;
  correctedAction: RoutingAction;
  originalContextId: string;
  correctedContextId: string;
  correctedContextName: string;
  reason: string;
  hindsightSynced: boolean;
  createdAt: string;
}

export type ActivityEventType =
  | 'OBJECTIVE_DETECTED'
  | 'CONTEXT_SWITCHED'
  | 'MEMORY_RETAINED'
  | 'INFORMATION_ARCHIVED'
  | 'DUPLICATE_IDENTIFIED'
  | 'MEMORY_RECALLED'
  | 'MEMORY_REFLECTED'
  | 'USER_CORRECTION_RECEIVED'
  | 'MEMORY_INVALIDATED'
  | 'SECURITY_FILTER_TRIGGERED';

export interface ActivityEvent {
  id: string;
  userId: string;
  orgId: string;
  type: ActivityEventType;
  contextId?: string;
  contextName?: string;
  summary: string;
  detail: string;
  hindsightOperation?: 'retain' | 'recall' | 'reflect' | 'delete';
  timestamp: string;
}

export interface UserSettings {
  relevanceThreshold: number;
  autoContextSwitching: boolean;
  memoryRetentionPolicy: 'balanced' | 'strict_curation' | 'comprehensive';
  redactSensitiveData: boolean;
  blockPromptInjection: boolean;
  preferredProvider: ModelProvider;
  preferredModel: string;
  enableSideBySideBaseline: boolean;
}

export interface ServiceHealth {
  hindsight: {
    configured: boolean;
    mode: 'cloud' | 'self-hosted' | 'local-fallback';
    endpoint: string;
    lastSyncAt?: string;
    lastError?: string;
  };
  llm: {
    geminiConfigured: boolean;
    groqConfigured: boolean;
    activeProvider: ModelProvider;
    activeModel: string;
  };
  redis: {
    configured: boolean;
    mode: 'upstash-rest' | 'in-memory';
  };
  database: {
    configured: boolean;
    mode: 'mongodb-atlas' | 'local-json-store';
  };
}

export interface SyntheticEvalCase {
  id: string;
  category: 'software_dev' | 'customer_support' | 'enterprise_ops' | 'topic_switch' | 'noise_discard' | 'security_defense' | 'correction_learning';
  title: string;
  activeContextName: string;
  activeContextKeywords: string[];
  userInput: string;
  expectedAction: RoutingAction;
  expectedContextName: string;
  criticalFactMustRetain?: string;
  distractorNoisePresent?: string;
  priorCorrectionHint?: {
    queryText: string;
    correctedAction: RoutingAction;
    correctedContextName: string;
    reason: string;
  };
}

export interface EvalCaseOutcome {
  caseId: string;
  title: string;
  category: SyntheticEvalCase['category'];
  expectedAction: RoutingAction;
  predictedAction: RoutingAction;
  actionMatched: boolean;
  baselineTokens: number;
  contextGuardTokens: number;
  tokensSaved: number;
  tokenSavingsPct: number;
  noiseExcluded: boolean;
  correctionApplied: boolean;
  latencyMs: number;
}

export interface EvaluationRunResult {
  runId: string;
  executedAt: string;
  totalCases: number;
  classificationAccuracyPct: number;
  contextSwitchAccuracyPct: number;
  noiseExclusionRatePct: number;
  totalBaselineTokens: number;
  totalContextGuardTokens: number;
  measuredTokenSavingsPct: number;
  avgLatencyMs: number;
  outcomes: EvalCaseOutcome[];
}

export interface WorkspaceState {
  currentUser: UserProfile;
  availableUsers: UserProfile[];
  activeContextId: string;
  contexts: ContextNode[];
  memories: MemoryItem[];
  turns: ChatTurn[];
  corrections: CorrectionRecord[];
  activities: ActivityEvent[];
  settings: UserSettings;
  health: ServiceHealth;
  lastEvaluation?: EvaluationRunResult;
}
