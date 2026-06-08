'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChatResult } from '@/lib/api';

export function InspectorDrawer({
  result,
  onClose,
}: {
  result: ChatResult | null;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!result) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [result]);

  if (!mounted || !result) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex" onClick={onClose} role="presentation">
      <div className="flex-1 bg-black/40 backdrop-blur-sm" />
      <aside
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-full overflow-y-auto border-l border-zlaya-border bg-zlaya-panel p-4 shadow-soft sm:max-w-xl sm:p-5"
      >
        <header className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-sm font-semibold text-zlaya-text">Trace da decisão</h3>
            <p className="text-[11px] text-zlaya-mute">
              turn {result.turnId.slice(0, 8)}… · {result.durationMs}ms · stored: {result.audit.stored}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-zlaya-border px-2 py-1 text-xs text-zlaya-mute hover:text-zlaya-text"
          >
            fechar
          </button>
        </header>

        <Section title="Etapa 1 — Perfil e faixa etária">
          <KV k="ageDays" v={result.ageDays} />
          <KV k="band" v={result.ageBand ? `${result.ageBand.id} · ${result.ageBand.label}` : '—'} />
        </Section>

        <Section title="Etapa 2 — Classificação de intenção">
          <KV k="intent" v={result.intent?.intent} />
          <KV k="confidence" v={result.intent ? `${(result.intent.confidence * 100).toFixed(0)}%` : '—'} />
          <KV k="source" v={result.intent?.source} />
          {result.intent?.rationale && <KV k="rationale" v={result.intent.rationale} />}
        </Section>

        <Section title="Etapa 2b — Red flags clínicos">
          <KV k="hasRedFlag" v={String(result.clinical?.hasRedFlag)} />
          {result.clinical?.redFlags?.length > 0 && (
            <ul className="mt-1 list-disc pl-5 text-xs text-zlaya-danger/90">
              {result.clinical.redFlags.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Etapa 4 — Recuperação (RAG)">
          <KV k="status" v={result.retrieval?.status} />
          <KV k="confidence" v={result.retrieval ? `${(result.retrieval.confidence * 100).toFixed(0)}%` : '—'} />
          <KV k="topSimilarity" v={result.retrieval ? `${(result.retrieval.topSimilarity * 100).toFixed(0)}%` : '—'} />
          <div className="mt-2 grid gap-1">
            {(result.retrieval?.chunks || []).map((c) => (
              <div
                key={c.id}
                className="rounded-md border border-zlaya-border bg-zlaya-bg/60 px-2.5 py-1.5 text-[12px]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-zlaya-text">{c.id}</span>
                  <span className="text-zlaya-mute">sim {(c.similarity * 100).toFixed(0)}%</span>
                </div>
                <div className="text-[11px] text-zlaya-mute">
                  theme: {c.theme} · safety: {c.safetyLevel} {c.intentMatch ? '· intent-match' : ''}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Etapa 5 — Decisão operacional">
          <KV k="route" v={result.route} />
          <pre className="mt-1 whitespace-pre-wrap rounded-md border border-zlaya-border bg-zlaya-bg/60 p-2 text-[11.5px] text-zlaya-text">
            {JSON.stringify(result.routeDetails, null, 2)}
          </pre>
        </Section>

        <Section title="Etapa 7 — Guard pós-geração">
          <KV k="safe" v={String(result.safety?.safe)} />
          {result.safety?.violations?.length > 0 && (
            <ul className="mt-1 list-disc pl-5 text-xs text-zlaya-danger/90">
              {result.safety.violations.map((v, i) => (
                <li key={i}>
                  {v.kind}: <span className="font-mono">{v.term}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Resposta final">
          <pre className="whitespace-pre-wrap rounded-md border border-zlaya-border bg-zlaya-bg/60 p-2 text-[12px] text-zlaya-text">
            {result.response.text}
          </pre>
        </Section>
      </aside>
    </div>,
    document.body,
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-4 rounded-lg border border-zlaya-border bg-zlaya-panel2/50 p-3">
      <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zlaya-mute">
        {title}
      </h4>
      <div className="space-y-1">{children}</div>
    </section>
  );
}

function KV({ k, v }: { k: string; v: unknown }) {
  return (
    <div className="flex items-baseline gap-2 text-xs">
      <span className="w-28 text-zlaya-mute">{k}</span>
      <span className="break-all text-zlaya-text">{String(v ?? '—')}</span>
    </div>
  );
}
