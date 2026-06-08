'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { api, BabyProfile, ChatResult } from '@/lib/api';
import { BabyProfileCard } from '@/components/BabyProfileCard';
import { MessageBubble, type Message } from '@/components/MessageBubble';
import { ChatComposer } from '@/components/ChatComposer';
import { InspectorDrawer } from '@/components/InspectorDrawer';

const PILOT_NAMESPACE = 'RN';
const STORAGE_KEY = 'zlaya:profile:v1';

const SUGGESTIONS = [
  'Meu bebê de 17 dias só dorme mamando e acorda quando coloco no berço.',
  'Meu RN de 10 dias chora muito à noite, parece cólica.',
  'Como saber se meu bebê está mamando direito?',
  'Meu bebê acorda em 5 minutos quando deito no berço.',
];

export default function ChatPage() {
  const [profile, setProfile] = useState<BabyProfile>({
    motherName: '',
    babyName: '',
    ageDays: 14,
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState(false);
  const [inspect, setInspect] = useState<ChatResult | null>(null);
  const [info, setInfo] = useState<{ llm: string; itemCount: number } | null>(null);
  const [resolvedBand, setResolvedBand] = useState<{ id: string; label: string } | null>(null);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [conversationId] = useState(() => uuid());

  useEffect(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) setProfile((p) => ({ ...p, ...JSON.parse(cached) }));
    } catch { /* noop */ }

    api.health().then((h) => {
      setInfo({
        llm: h.llm,
        itemCount: (h.vectorIndex as any)?.itemCount ?? 0,
      });
    }).catch(() => setInfo(null));
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch { /* noop */ }
  }, [profile]);

  // Compute current band purely client-side for the badge.
  useEffect(() => {
    const days = profile.ageDays;
    if (typeof days !== 'number' || !Number.isFinite(days) || days < 0) {
      setResolvedBand(null);
      return;
    }
    if (days <= 28) setResolvedBand({ id: 'RN', label: 'RN (0–28 dias)' });
    else if (days <= 60) setResolvedBand({ id: '30_60', label: '30 a 60 dias' });
    else if (days <= 90) setResolvedBand({ id: '60_90', label: '60 a 90 dias' });
    else if (days <= 120) setResolvedBand({ id: '90_120', label: '90 a 120 dias' });
    else if (days <= 180) setResolvedBand({ id: '4_6m', label: '4 a 6 meses' });
    else if (days <= 365) setResolvedBand({ id: '7_12m', label: '7 a 12 meses' });
    else setResolvedBand({ id: '13_36m', label: '13 a 36 meses' });
  }, [profile.ageDays]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);
  }, [messages, pending]);

  async function handleSend(text: string) {
    const userMsg: Message = { role: 'user', content: text, id: uuid() };
    const pendingMsg: Message = { role: 'assistant', content: '', id: uuid(), pending: true };
    setMessages((m) => [...m, userMsg, pendingMsg]);
    setPending(true);

    try {
      const result = await api.sendMessage({
        conversationId,
        message: text,
        babyProfile: profile,
        conversation: messages
          .filter((m) => !('pending' in m && (m as any).pending))
          .map((m) => ({ role: m.role, content: m.content })),
      });

      setMessages((m) =>
        m.map((msg) =>
          msg.id === pendingMsg.id
            ? { role: 'assistant', id: msg.id, content: result.response.text, result }
            : msg,
        ),
      );
    } catch (err) {
      setMessages((m) =>
        m.map((msg) =>
          msg.id === pendingMsg.id
            ? {
                role: 'assistant',
                id: msg.id,
                content:
                  'Não foi possível processar agora. Verifique se o backend está em execução em ' +
                  (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000') +
                  '.',
              }
            : msg,
        ),
      );
    } finally {
      setPending(false);
    }
  }

  const pilotActive = resolvedBand?.id === PILOT_NAMESPACE;

  return (
    <>
    <main className="grid h-screen w-screen grid-cols-[320px_1fr] bg-zlaya-bg text-zlaya-text">
      {/* Left rail */}
      <aside className="flex h-full flex-col gap-4 border-r border-zlaya-border bg-zlaya-bg/60 p-4">
        <header className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-zlaya-text">Zlaya</div>
            <div className="text-[11px] uppercase tracking-wider text-zlaya-mute">
              Pilot RN · 0–28 dias
            </div>
          </div>
          <Link
            href="/admin/audit"
            className="rounded-md border border-zlaya-border px-2 py-1 text-[11px] uppercase tracking-wider text-zlaya-mute transition hover:text-zlaya-text"
          >
            Audit
          </Link>
        </header>

        <BabyProfileCard
          profile={profile}
          onChange={setProfile}
          ageBandLabel={resolvedBand?.label || null}
          pilotActive={pilotActive}
        />

        <section className="rounded-xl border border-zlaya-border bg-zlaya-panel p-4 shadow-soft">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zlaya-mute">
            Cenários sugeridos
          </h2>
          <div className="grid gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                disabled={pending}
                className="rounded-md border border-zlaya-border bg-zlaya-panel2/50 px-2.5 py-2 text-left text-[12.5px] leading-snug text-zlaya-text transition hover:border-zlaya-accent/40 hover:bg-zlaya-panel2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-auto rounded-xl border border-zlaya-border bg-zlaya-panel p-3 text-[11px] text-zlaya-mute">
          <div className="flex items-center justify-between">
            <span>Backend</span>
            <span className={info ? 'text-zlaya-ok' : 'text-zlaya-danger'}>
              {info ? 'conectado' : 'offline'}
            </span>
          </div>
          {info && (
            <>
              <div className="flex items-center justify-between">
                <span>LLM</span>
                <span className="text-zlaya-text">{info.llm}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Chunks indexados</span>
                <span className="text-zlaya-text">{info.itemCount}</span>
              </div>
            </>
          )}
        </section>
      </aside>

      {/* Conversation column */}
      <section className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-zlaya-border bg-zlaya-bg/80 px-6 py-3 backdrop-blur">
          <div>
            <h1 className="text-sm font-semibold">Conversa com a Zlaya</h1>
            <p className="text-[11px] text-zlaya-mute">
              RAG controlado · 7 caminhos de decisão · auditoria por turno
            </p>
          </div>
        </header>

        <div ref={scrollerRef} className="flex-1 overflow-y-auto px-6 py-6">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-xl border border-dashed border-zlaya-border bg-zlaya-panel/40 p-6 text-center text-sm text-zlaya-mute">
              Comece descrevendo, com as palavras da mãe, o que está acontecendo com o bebê.
              A Zlaya identifica a faixa etária pelo perfil, classifica a intenção,
              busca apenas conteúdos autorizados da faixa ativa e decide entre 7 caminhos
              operacionais (responder, perguntar, encaminhar para aula, fallback, avaliação profissional, bloqueio ou suporte humano).
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-3">
              {messages.map((m) => (
                <MessageBubble key={m.id} message={m} onInspect={setInspect} />
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-zlaya-border bg-zlaya-bg/80 px-6 py-4 backdrop-blur">
          <div className="mx-auto max-w-3xl">
            <ChatComposer onSend={handleSend} disabled={pending} />
          </div>
        </div>
      </section>
    </main>

    <InspectorDrawer result={inspect} onClose={() => setInspect(null)} />
    </>
  );
}
