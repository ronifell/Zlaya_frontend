'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { RouteBadge } from '@/components/RouteBadge';

type AuditRow = {
  id: string;
  createdAt: string;
  conversationId: string | null;
  namespace: string;
  ageDays: number | null;
  intent: string | null;
  intentConfidence: number | null;
  retrievalConfidence: number | null;
  topSimilarity: number | null;
  routePath: string | null;
  routeReason: string | null;
  fallbackUsed: boolean;
  forbiddenHits: number;
  responseSource: string | null;
  durationMs: number | null;
  question: string | null;
  response: string | null;
  retrievedChunks?: Array<{ id: string; similarity: number; theme?: string; safetyLevel?: string }>;
  safety?: { safe: boolean; violations: { term: string; kind: string }[] };
};

export default function AuditPage() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    try {
      const [recent, cfg] = await Promise.all([api.recentAudit(100), api.configInfo()]);
      setRows(recent.items as AuditRow[]);
      setConfig(cfg);
      setError(null);
    } catch (e: any) {
      setError(e?.message || 'Erro ao buscar auditoria.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { reload(); }, []);

  const filtered = rows.filter((r) => (filter === 'all' ? true : r.routePath === filter));
  const stats = computeStats(rows);

  return (
    <main className="min-h-screen bg-zlaya-bg p-4 text-zlaya-text sm:p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href="/"
              className="text-[11px] uppercase tracking-wider text-zlaya-mute hover:text-zlaya-text"
            >
              ← voltar para o chat
            </Link>
            <h1 className="mt-1 text-xl font-semibold">Auditoria de turnos da Zlaya</h1>
            <p className="text-sm text-zlaya-mute">
              Cada turno do pipeline é registrado com: pergunta, idade, intenção, recuperação,
              caminho operacional, fallback, hits de regras proibidas, tempo e resposta final.
            </p>
          </div>
          <button
            onClick={reload}
            className="self-start rounded-md border border-zlaya-border px-3 py-1.5 text-xs uppercase tracking-wider text-zlaya-mute hover:text-zlaya-text sm:self-auto"
          >
            atualizar
          </button>
        </header>

        {config && (
          <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat label="LLM" value={config.llmProvider} />
            <Stat label="Chat model" value={config.chatModel} />
            <Stat label="Embedding" value={config.embeddingModel} />
            <Stat label="Faixa ativa" value={(config.activeNamespaces || []).join(', ')} />
            <Stat label="min. conf. resposta" value={`${(config.retrieval.answerMinConfidence * 100).toFixed(0)}%`} />
          </section>
        )}

        <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Turnos" value={stats.total} />
          <Stat label="Diretos" value={stats.direct} accent="ok" />
          <Stat label="Fallback / interrupt" value={stats.softFail} accent="warn" />
          <Stat label="Suporte humano / clínico" value={stats.escalations} accent="danger" />
        </section>

        <section className="mb-3 flex flex-wrap gap-2">
          {['all', 'answer_directly', 'ask_more_context', 'forward_to_lesson', 'fallback', 'recommend_professional', 'interrupt_unsafe', 'route_to_human_support'].map((opt) => (
            <button
              key={opt}
              onClick={() => setFilter(opt)}
              className={`rounded-md border px-2.5 py-1 text-[11px] uppercase tracking-wider transition ${
                filter === opt
                  ? 'border-zlaya-accent bg-zlaya-accent/15 text-zlaya-accent'
                  : 'border-zlaya-border bg-zlaya-panel text-zlaya-mute hover:text-zlaya-text'
              }`}
            >
              {opt === 'all' ? 'todos' : opt}
            </button>
          ))}
        </section>

        {error && <div className="mb-4 rounded-md border border-zlaya-danger/30 bg-zlaya-danger/10 p-3 text-sm text-zlaya-danger">{error}</div>}

        {loading ? (
          <div className="rounded-xl border border-zlaya-border bg-zlaya-panel p-6 text-sm text-zlaya-mute">carregando…</div>
        ) : (
          <div className="grid gap-3">
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zlaya-border bg-zlaya-panel/40 p-6 text-sm text-zlaya-mute">
                Nenhum turno encontrado para este filtro.
              </div>
            ) : (
              filtered.map((r) => <AuditRowCard key={r.id} row={r} />)
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function AuditRowCard({ row }: { row: AuditRow }) {
  return (
    <article className="rounded-xl border border-zlaya-border bg-zlaya-panel p-4 shadow-soft">
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <RouteBadge route={row.routePath || ''} />
        <span className="text-[11px] uppercase tracking-wider text-zlaya-mute">
          {new Date(row.createdAt).toLocaleString('pt-BR')} · {row.durationMs}ms · {row.namespace}
          {row.ageDays !== null ? ` · ${row.ageDays}d` : ''}
        </span>
        {row.fallbackUsed && (
          <span className="rounded-md border border-zlaya-warn/30 bg-zlaya-warn/10 px-1.5 py-0.5 text-[10px] uppercase text-zlaya-warn">
            fallback
          </span>
        )}
        {row.forbiddenHits > 0 && (
          <span className="rounded-md border border-zlaya-danger/30 bg-zlaya-danger/10 px-1.5 py-0.5 text-[10px] uppercase text-zlaya-danger">
            {row.forbiddenHits} forbidden hits
          </span>
        )}
      </header>

      <div className="grid gap-2 md:grid-cols-2">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-zlaya-mute">pergunta</div>
          <div className="rounded-md border border-zlaya-border bg-zlaya-bg/50 p-2 text-sm">{row.question}</div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-zlaya-mute">resposta</div>
          <div className="max-h-44 overflow-y-auto rounded-md border border-zlaya-border bg-zlaya-bg/50 p-2 text-sm whitespace-pre-wrap">
            {row.response}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-[12px] md:grid-cols-4">
        <KV k="intent" v={`${row.intent || '—'} (${pct(row.intentConfidence)})`} />
        <KV k="rag conf" v={pct(row.retrievalConfidence)} />
        <KV k="top sim" v={pct(row.topSimilarity)} />
        <KV k="resp source" v={row.responseSource || '—'} />
      </div>

      {row.retrievedChunks && row.retrievedChunks.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-[11px] uppercase tracking-wider text-zlaya-mute hover:text-zlaya-text">
            chunks recuperados ({row.retrievedChunks.length})
          </summary>
          <div className="mt-2 grid gap-1">
            {row.retrievedChunks.map((c) => (
              <div key={c.id} className="rounded-md border border-zlaya-border bg-zlaya-bg/50 px-2 py-1 text-[11.5px]">
                <span className="font-mono text-zlaya-text">{c.id}</span>
                <span className="ml-2 text-zlaya-mute">
                  sim {pct(c.similarity)} · {c.theme} · {c.safetyLevel}
                </span>
              </div>
            ))}
          </div>
        </details>
      )}
    </article>
  );
}

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: 'ok' | 'warn' | 'danger' }) {
  const tone =
    accent === 'ok' ? 'text-zlaya-ok' :
    accent === 'warn' ? 'text-zlaya-warn' :
    accent === 'danger' ? 'text-zlaya-danger' : 'text-zlaya-text';
  return (
    <div className="rounded-lg border border-zlaya-border bg-zlaya-panel p-3">
      <div className="text-[11px] uppercase tracking-wider text-zlaya-mute">{label}</div>
      <div className={`mt-1 text-base font-semibold ${tone}`}>{value}</div>
    </div>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-md border border-zlaya-border bg-zlaya-bg/40 px-2 py-1">
      <div className="text-[10px] uppercase tracking-wider text-zlaya-mute">{k}</div>
      <div className="truncate text-zlaya-text">{v}</div>
    </div>
  );
}

function pct(v: number | null | undefined) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  return `${(v * 100).toFixed(0)}%`;
}

function computeStats(rows: AuditRow[]) {
  let direct = 0;
  let softFail = 0;
  let escalations = 0;
  for (const r of rows) {
    if (r.routePath === 'answer_directly') direct++;
    else if (r.routePath === 'fallback' || r.routePath === 'interrupt_unsafe') softFail++;
    else if (r.routePath === 'recommend_professional' || r.routePath === 'route_to_human_support') escalations++;
  }
  return { total: rows.length, direct, softFail, escalations };
}
