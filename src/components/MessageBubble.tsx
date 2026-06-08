'use client';

import { ChatResult } from '@/lib/api';
import { LessonCard } from './LessonCard';
import { RouteBadge } from './RouteBadge';
import { ZlayaMascot } from './Icon';

type UserMessage = { role: 'user'; content: string; id: string };
type AssistantMessage = {
  role: 'assistant';
  content: string;
  id: string;
  result?: ChatResult;
  pending?: boolean;
};

export type Message = UserMessage | AssistantMessage;

export function MessageBubble({
  message,
  onInspect,
}: {
  message: Message;
  onInspect?: (result: ChatResult) => void;
}) {
  if (message.role === 'user') {
    return (
      <div className="flex min-w-0 w-full justify-end fade-in">
        <div className="max-w-[80%] break-words rounded-2xl rounded-br-md bg-zlaya-accent px-4 py-2.5 text-sm text-white shadow-soft">
          {message.content}
        </div>
      </div>
    );
  }

  const r = message.result;
  const lessons = (r?.response.suggestedLessons || []) as { id: string; title: string; appPath: string; track: string }[];
  const metaLessons = (r?.response.meta as any)?.lessons as { id: string; title: string; appPath: string; track: string }[] | undefined;
  const allLessons = dedupeLessons([...(lessons || []), ...(metaLessons || [])]);

  return (
    <div className="flex min-w-0 w-full justify-start gap-2 fade-in">
      <div className="mt-1 hidden shrink-0 sm:block">
        <ZlayaMascot size={32} />
      </div>
      <div className="min-w-0 w-full max-w-full overflow-hidden rounded-2xl rounded-bl-md border border-white/70 bg-white/95 p-3 shadow-soft backdrop-blur-sm sm:max-w-[88%]">
        <div className="mb-2 flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zlaya-accent">Zlaya</span>
          {!message.pending && r && <RouteBadge route={r.route} kind={r.response.kind} />}
          {!message.pending && r?.intent && (
            <span className="rounded-full border border-zlaya-border bg-zlaya-panel2/60 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-zlaya-mute">
              intent: {r.intent.intent} · {(r.intent.confidence * 100).toFixed(0)}%
            </span>
          )}
          {!message.pending && r?.retrieval && (
            <span className="rounded-full border border-zlaya-border bg-zlaya-panel2/60 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-zlaya-mute">
              RAG: {(r.retrieval.confidence * 100).toFixed(0)}% · sim {(r.retrieval.topSimilarity * 100).toFixed(0)}%
            </span>
          )}
          {!message.pending && r?.ageBand && (
            <span className="rounded-full border border-zlaya-border bg-zlaya-panel2/60 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-zlaya-mute">
              {r.ageBand.label}
            </span>
          )}
        </div>

        <div className="min-h-[1.5rem]">
          {message.pending ? (
            <div className="flex items-center gap-2 py-1 text-sm text-zlaya-mute">
              <span className="inline-flex gap-1">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zlaya-accent/60" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zlaya-accent/60 [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zlaya-accent/60 [animation-delay:240ms]" />
              </span>
              pensando…
            </div>
          ) : (
            <div className="break-words whitespace-pre-wrap text-[14.5px] leading-relaxed text-zlaya-text">
              {message.content}
            </div>
          )}
        </div>

        {!message.pending && allLessons.length > 0 && (
          <div className="mt-3 grid min-w-0 gap-1.5">
            {allLessons.map((l) => (
              <LessonCard key={l.id} lesson={l} />
            ))}
          </div>
        )}

        {!message.pending && r?.response.draftBlocked && (
          <details className="mt-3 rounded-lg border border-zlaya-danger/30 bg-zlaya-danger/5 px-3 py-2 text-xs text-zlaya-danger/90">
            <summary className="cursor-pointer font-medium">
              Rascunho bloqueado pelo guard pós-geração
            </summary>
            <pre className="mt-2 max-w-full break-words whitespace-pre-wrap text-[11.5px] leading-relaxed">{r.response.draftBlocked}</pre>
          </details>
        )}

        {!message.pending && r && onInspect && (
          <button
            onClick={() => onInspect(r)}
            className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-zlaya-mute transition hover:text-zlaya-accent"
          >
            Ver detalhes da decisão →
          </button>
        )}
      </div>
    </div>
  );
}

function dedupeLessons(
  lessons: { id: string; title: string; appPath: string; track: string }[],
) {
  const seen = new Set<string>();
  return lessons.filter((lesson) => {
    if (seen.has(lesson.id)) return false;
    seen.add(lesson.id);
    return true;
  });
}
