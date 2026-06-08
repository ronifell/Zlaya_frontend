'use client';

import { useRef, useState } from 'react';
import { LockIcon, SendIcon } from './Icon';

type Props = {
  disabled?: boolean;
  onSend: (text: string) => void;
  ageBandLabel?: string | null;
};

export function ChatComposer({ onSend, disabled, ageBandLabel }: Props) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const bandLabel = ageBandLabel || 'RN (0–28 dias)';

  function submit() {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText('');
    requestAnimationFrame(() => ref.current?.focus());
  }

  return (
    <div className="rounded-[1.35rem] border border-zlaya-border/80 bg-zlaya-panel p-2.5 shadow-soft transition focus-within:border-zlaya-accent/40 focus-within:shadow-ring sm:p-4">
      <textarea
        ref={ref}
        rows={2}
        value={text}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder="Descreva o que está acontecendo com o bebê…"
        className="block min-h-[3.25rem] w-full resize-none rounded-xl bg-transparent px-1 py-0.5 text-[15px] leading-snug text-zlaya-text placeholder:text-zlaya-mute/80 focus:outline-none sm:min-h-[5rem] sm:py-1 sm:leading-relaxed"
      />
      <div className="mt-1.5 flex items-end justify-between gap-3 border-t border-zlaya-border/60 pt-2.5 sm:mt-2 sm:pt-3">
        <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-zlaya-mute">
          <LockIcon size={13} className="shrink-0 text-zlaya-mute" />
          <span className="truncate">Método Eliana Dias · {bandLabel}</span>
        </span>
        <button
          onClick={submit}
          disabled={disabled || !text.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zlaya-accent px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-soft transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendIcon size={14} />
          Enviar
        </button>
      </div>
    </div>
  );
}
