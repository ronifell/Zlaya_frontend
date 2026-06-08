export type AgeBand = {
  id: string;
  label: string;
  minDays: number;
  maxDays: number;
};

export type BabyProfile = {
  babyName?: string;
  motherName?: string;
  ageDays?: number;
  birthDate?: string;
};

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type RetrievedChunkSummary = {
  id: string;
  similarity: number;
  rerankScore?: number;
  intentMatch?: boolean;
  theme?: string;
  safetyLevel?: string;
  relatedLessons?: string[];
};

export type ChatResult = {
  turnId: string;
  conversationId: string | null;
  babyProfile: BabyProfile | null;
  ageDays: number | null;
  ageBand: AgeBand | null;
  intent: { intent: string; confidence: number; rationale?: string; source?: string } | null;
  retrieval: {
    status: string;
    confidence: number;
    topSimilarity: number;
    chunks: RetrievedChunkSummary[];
  } | null;
  route: string | null;
  routeDetails: Record<string, unknown> | null;
  safety: { safe: boolean; violations: { term: string; kind: string }[] };
  clinical: { hasRedFlag: boolean; redFlags: string[] };
  response: {
    text: string;
    kind: string;
    suggestedLessons?: { id: string; title: string; appPath: string; track: string }[];
    meta?: Record<string, unknown>;
    draftBlocked?: string;
  };
  durationMs: number;
  audit: { stored: 'postgres' | 'file' };
};

const BASE = '/api/zlaya';

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  if (!res.ok) {
    let detail: unknown = null;
    try { detail = await res.json(); } catch { /* noop */ }
    const err = new Error(`Request failed: ${res.status}`) as Error & { detail?: unknown };
    err.detail = detail;
    throw err;
  }
  return res.json() as Promise<T>;
}

export const api = {
  sendMessage(payload: {
    conversationId: string;
    message: string;
    babyProfile?: BabyProfile;
    conversation: ChatMessage[];
  }) {
    return jsonFetch<ChatResult>(`${BASE}/chat`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  recentAudit(limit = 50) {
    return jsonFetch<{ items: any[]; count: number }>(
      `${BASE}/audit/recent?limit=${limit}`,
    );
  },

  configInfo() {
    return jsonFetch<{
      activeNamespaces: string[];
      retrieval: { minSimilarity: number; answerMinConfidence: number; topK: number; rerankK: number };
      llmProvider: string;
      chatModel: string;
      embeddingModel: string;
    }>(`${BASE}/audit/config`);
  },

  indexInfo() {
    return jsonFetch<{
      provider: string;
      embeddingModel: string;
      builtAt: string | null;
      itemCount: number;
      namespaces: string[];
    }>(`${BASE}/audit/index`);
  },

  health() {
    return jsonFetch<{
      status: string;
      llm: string;
      activeNamespaces: string[];
      vectorIndex: { itemCount?: number; namespaces?: string[] } & Record<string, unknown>;
    }>(`${BASE}/health`);
  },

  bands() {
    return jsonFetch<{ bands: AgeBand[]; activeNamespaces: string[] }>(`${BASE}/profile/bands`);
  },
};
