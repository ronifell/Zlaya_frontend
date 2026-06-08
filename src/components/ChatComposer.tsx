'use client';

import { useRef, useState } from 'react';
import { LockIcon, SendIcon } from './Icon';

type Props = {
  disabled?: boolean;
  onSend: (text: string) => void;
};

export function ChatComposer({ onSend, disabled }: Props) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement | null>(null);

  function submit() {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText('');
    requestAnimationFrame(() => ref.current?.focus());
  }

  return (
    <div className="rounded-2xl border border-zlaya-border bg-zlaya-panel px-3 py-2.5 shadow-soft transition focus-within:border-zlaya-accent/50 focus-within:ring-4 focus-within:ring-zlaya-accent/15">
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
        className="block w-full resize-none rounded-md bg-transparent px-1 py-1 text-sm text-zlaya-text placeholder:text-zlaya-mute focus:outline-none"
      />
      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-zlaya-mute">
          <LockIcon size={12} className="shrink-0 text-zlaya-mute" />
          {/* Full disclaimer on sm+, short version on mobile */}
          <span className="hidden truncate sm:inline">
            A Zlaya responde com base restrita no Método Eliana Dias · Faixa: RN (0–28 dias)
          </span>
          <span className="truncate sm:hidden">Método Eliana Dias · RN (0–28 dias)</span>
        </span>
        <button
          onClick={submit}
          disabled={disabled || !text.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zlaya-accent px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-soft transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendIcon size={13} />
          <span className="hidden xs:inline sm:inline">Enviar</span>
        </button>
      </div>
    </div>
  );
}
