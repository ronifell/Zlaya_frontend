'use client';

import { useRef, useState } from 'react';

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
    <div className="rounded-xl border border-zlaya-border bg-zlaya-panel p-2 shadow-soft">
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
        placeholder="Descreva o que está acontecendo com o bebê… (Enter envia · Shift+Enter quebra linha)"
        className="block w-full resize-none rounded-md bg-transparent px-2 py-1.5 text-sm text-zlaya-text placeholder:text-zlaya-mute focus:outline-none"
      />
      <div className="flex items-center justify-between px-1 pb-1">
        <span className="text-[11px] text-zlaya-mute">
          A Zlaya responde com base estrita no Método Eliana Dias (faixa RN ativa).
        </span>
        <button
          onClick={submit}
          disabled={disabled || !text.trim()}
          className="rounded-md bg-zlaya-accent px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-zlaya-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
