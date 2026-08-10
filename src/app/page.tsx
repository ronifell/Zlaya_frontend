'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { api, BabyProfile, ChatResult } from '@/lib/api';
import { BabyProfileCard } from '@/components/BabyProfileCard';
import { MessageBubble, type Message } from '@/components/MessageBubble';
import { ChatComposer } from '@/components/ChatComposer';
import { InspectorDrawer } from '@/components/InspectorDrawer';
import { DreamScene } from '@/components/DreamScene';
import { ZlayaLogo } from '@/components/ZlayaLogo';
import {
  BabyIcon,
  ChatIcon,
  ChevronRightIcon,
  LightbulbIcon,
  LockIcon,
  LogoutIcon,
  MenuIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UserIcon,
  XIcon,
} from '@/components/Icon';

const PILOT_NAMESPACES = new Set(['RN', '30_60']);
const STORAGE_KEY = 'zlaya:profile:v1';

const SUGGESTIONS = [
  'Meu bebê de 17 dias só dorme mamando e acorda quando coloco no berço.',
  'Meu RN só tira sonecas muito curtas durante o dia.',
  'Como saber se meu bebê está mamando o suficiente?',
  'Meu bebê acorda em 5 minutos quando coloco no berço.',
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  /* Close sidebar whenever a suggestion fires on mobile */
  async function handleSend(text: string) {
    setSidebarOpen(false);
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
    } catch {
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

  const pilotActive = resolvedBand ? PILOT_NAMESPACES.has(resolvedBand.id) : false;
  const isEmpty = messages.length === 0;

  return (
    <>
      {/* ─── Root shell ─────────────────────────────────────────────────────── */}
      <main className="relative h-[100dvh] w-screen overflow-hidden text-zlaya-text md:grid md:grid-cols-[300px_minmax(0,1fr)]">

        {/* Mobile backdrop — tapping it closes the sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* ─── Left sidebar ───────────────────────────────────────────────── */}
        <aside
          className={[
            'fixed inset-y-0 left-0 z-40 flex w-[285px] flex-col gap-4 overflow-y-auto border-r border-zlaya-border bg-zlaya-gradient p-4 shadow-xl backdrop-blur transition-transform duration-300',
            'md:relative md:z-auto md:flex md:h-full md:w-auto md:translate-x-0 md:overflow-y-auto md:bg-zlaya-panel/95 md:shadow-none md:backdrop-blur-none md:transition-none',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          ].join(' ')}
        >
          {/* Mobile close row */}
          <div className="flex items-center justify-between md:hidden">
            <span className="text-xs font-semibold uppercase tracking-wider text-zlaya-mute">Menu</span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Fechar menu"
              className="grid h-8 w-8 place-items-center rounded-lg border border-zlaya-border text-zlaya-mute hover:text-zlaya-text"
            >
              <XIcon size={16} />
            </button>
          </div>

          {/* Brand header */}
          <header className="flex items-center rounded-2xl border border-zlaya-border bg-zlaya-panel p-3 shadow-soft">
            <div className="flex items-center gap-3">
              <ZlayaLogo size={42} priority />
              <div className="leading-tight">
                <div className="text-base font-bold text-zlaya-text">Zlaya</div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-zlaya-mute">
                  Filo · RN · 30–60 dias
                </div>
              </div>
            </div>
          </header>

          {/* Profile */}
          <BabyProfileCard
            profile={profile}
            onChange={setProfile}
            ageBandLabel={resolvedBand?.label || null}
            pilotActive={pilotActive}
          />

          {/* Suggestions */}
          <section className="rounded-2xl border border-zlaya-border bg-zlaya-panel p-4 shadow-soft">
            <h2 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zlaya-mute">
              <span className="grid h-5 w-5 place-items-center rounded-md bg-zlaya-accent/10 text-zlaya-accent">
                <LightbulbIcon size={12} />
              </span>
              Cenários sugeridos
            </h2>
            <div className="grid gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  disabled={pending}
                  className="group flex items-start justify-between gap-2 rounded-xl border border-zlaya-border bg-zlaya-panel2/60 px-3 py-2.5 text-left text-[12.5px] leading-snug text-zlaya-text transition hover:border-zlaya-accent/40 hover:bg-zlaya-panel hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex-1">{s}</span>
                  <ChevronRightIcon
                    size={14}
                    className="mt-0.5 shrink-0 text-zlaya-mute transition group-hover:translate-x-0.5 group-hover:text-zlaya-accent"
                  />
                </button>
              ))}
            </div>
          </section>

          {/* User / session card */}
          <section className="mt-auto rounded-2xl border border-zlaya-border bg-zlaya-panel p-3 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zlaya-panel2 text-zlaya-mute">
                <UserIcon size={16} />
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-sm font-semibold text-zlaya-text">Usuária</div>
                <div className="truncate text-[11px] text-zlaya-mute">Plano Essencial</div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span
                  className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    info
                      ? 'bg-zlaya-ok/10 text-zlaya-ok'
                      : 'bg-zlaya-danger/10 text-zlaya-danger'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      info ? 'bg-zlaya-ok' : 'bg-zlaya-danger'
                    }`}
                  />
                  {info ? 'Conectada' : 'Offline'}
                </span>
                <Link
                  href="/admin/audit"
                  className="flex items-center gap-1 text-[11px] font-medium text-zlaya-mute hover:text-zlaya-accent"
                >
                  Sair
                  <LogoutIcon size={12} />
                </Link>
              </div>
            </div>
            {info && (
              <div className="mt-2 grid grid-cols-2 gap-1 border-t border-zlaya-border pt-2 text-[10px] text-zlaya-mute">
                <div className="flex items-center justify-between">
                  <span>LLM</span>
                  <span className="text-zlaya-text">{info.llm}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Chunks</span>
                  <span className="text-zlaya-text">{info.itemCount}</span>
                </div>
              </div>
            )}
          </section>
        </aside>

        {/* ─── Conversation column ─────────────────────────────────────────── */}
        <section className="relative flex h-[100dvh] min-h-0 w-full min-w-0 flex-col overflow-hidden md:h-full">

          {/* Top bar */}
          <header className="relative z-20 flex shrink-0 items-center justify-between border-b border-zlaya-border/60 bg-white/95 px-4 pb-2 pt-3 backdrop-blur-sm sm:px-6 sm:pb-3 sm:pt-4">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              {/* Hamburger — visible only on mobile */}
              <button
                type="button"
                aria-label="Abrir menu"
                onClick={() => setSidebarOpen(true)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/70 bg-white/90 text-zlaya-text shadow-soft transition hover:bg-white md:hidden"
              >
                <MenuIcon size={17} />
              </button>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-zlaya-accent text-white shadow-soft">
                <ChatIcon size={17} />
              </span>
              <div className="min-w-0 leading-tight">
                <h1 className="truncate text-[15px] font-bold text-zlaya-text sm:text-base">
                  Conversa com a Zlaya
                </h1>
                <p className="hidden truncate text-[11px] text-zlaya-mute sm:block">
                  Sua consultora · Caminho do sono do seu bebê com carinho
                </p>
              </div>
            </div>
            <Link
              href="/admin/audit"
              aria-label="Configurações e ajuda"
              className="ml-2 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/70 bg-white/90 text-zlaya-text shadow-soft transition hover:bg-white"
            >
              <SettingsIcon size={17} />
            </Link>
          </header>

          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            <DreamScene />

            {/* Conversation scroller */}
            <div ref={scrollerRef} className="relative z-[1] flex-1 overflow-x-hidden overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
              {isEmpty ? (
                <EmptyState />
              ) : (
                <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-3">
                  {messages.map((m) => (
                    <MessageBubble key={m.id} message={m} onInspect={setInspect} />
                  ))}
                </div>
              )}
            </div>

            {/* Composer */}
            <div className="relative z-10 shrink-0 px-4 pb-4 pt-2 sm:px-6 sm:pb-5">
              <div className="mx-auto max-w-3xl">
                <ChatComposer
                  onSend={handleSend}
                  disabled={pending}
                  ageBandLabel={resolvedBand?.label || null}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <InspectorDrawer result={inspect} onClose={() => setInspect(null)} />
    </>
  );
}

function EmptyState() {
  const features = [
    { icon: ShieldCheckIcon, label: 'Conteúdo autorizado' },
    { icon: BabyIcon, label: 'Respeita a faixa etária do bebê' },
    { icon: LockIcon, label: 'Seguro e privado' },
  ];

  return (
    <div className="flex min-h-full items-center justify-center py-2 sm:py-6">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/95 p-6 text-center shadow-soft backdrop-blur-sm sm:p-8">
        <div className="absolute -left-1 top-8 text-zlaya-accent2/50">
          <Spark />
        </div>
        <div className="absolute right-5 top-4 text-zlaya-accent/50">
          <Spark size={10} />
        </div>
        <div className="absolute right-12 top-16 text-zlaya-accent2/45">
          <Spark size={8} />
        </div>

        <div className="mx-auto mb-5 grid h-[5.5rem] w-[5.5rem] place-items-center rounded-full border-4 border-zlaya-panel2 bg-zlaya-panel2/80 p-1 shadow-soft sm:h-24 sm:w-24">
          <ZlayaLogo size={72} priority className="!h-[4.5rem] !w-[4.5rem] sm:!h-[5rem] sm:!w-[5rem]" />
        </div>
        <h2 className="text-lg font-bold leading-snug text-zlaya-accent sm:text-xl">
          Como posso ajudar você e seu bebê hoje?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-zlaya-mute sm:text-[13.5px]">
          Converse com a Zlaya sobre sono, rotina, sinais e desenvolvimento do seu bebê.
          A Zlaya usa o Método Eliana Dias e responde com base em conhecimento autorizado,
          respeitando a faixa etária e o caminho personalizado do seu bebê.
        </p>

        <div className="mt-6 rounded-2xl border border-zlaya-border/70 bg-zlaya-panel2/70 px-3 py-4 sm:px-4">
          <div className="grid grid-cols-3 divide-x divide-zlaya-border/80">
            {features.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2 px-1 sm:px-2">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-zlaya-accent shadow-soft">
                  <Icon size={16} />
                </span>
                <span className="text-[10px] font-medium leading-tight text-zlaya-mute sm:text-[11px]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Spark({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l1.6 6.4L20 10l-6.4 1.6L12 18l-1.6-6.4L4 10l6.4-1.6z" />
    </svg>
  );
}
