'use client';

import type { ReactNode } from 'react';
import { BabyProfile } from '@/lib/api';
import {
  BabyIcon,
  CalendarIcon,
  ChatIcon,
  InfoIcon,
  UserIcon,
} from './Icon';

type Props = {
  profile: BabyProfile;
  onChange: (next: BabyProfile) => void;
  ageBandLabel?: string | null;
  pilotActive?: boolean;
};

export function BabyProfileCard({ profile, onChange, ageBandLabel, pilotActive }: Props) {
  return (
    <section className="rounded-2xl border border-zlaya-border bg-zlaya-panel p-4 shadow-soft">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zlaya-mute">
          <span className="grid h-5 w-5 place-items-center rounded-md bg-zlaya-accent/10 text-zlaya-accent">
            <ChatIcon size={12} />
          </span>
          Perfil do bebê
        </h2>
        {ageBandLabel && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              pilotActive
                ? 'bg-zlaya-ok/10 text-zlaya-ok'
                : 'bg-zlaya-warn/10 text-zlaya-warn'
            }`}
          >
            {ageBandLabel}
          </span>
        )}
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Nome da mãe"
          value={profile.motherName || ''}
          placeholder="Ana"
          icon={<UserIcon size={14} />}
          onChange={(v) => onChange({ ...profile, motherName: v })}
        />
        <Field
          label="Nome do bebê"
          value={profile.babyName || ''}
          placeholder="Lara"
          icon={<BabyIcon size={14} />}
          onChange={(v) => onChange({ ...profile, babyName: v })}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field
          label="Idade (dias)"
          value={profile.ageDays?.toString() ?? ''}
          placeholder="17"
          icon={<CalendarIcon size={14} />}
          onChange={(v) => {
            const n = parseInt(v, 10);
            onChange({ ...profile, ageDays: Number.isFinite(n) ? n : undefined });
          }}
          type="number"
        />
        <Field
          label="Data de nascimento"
          value={profile.birthDate || ''}
          placeholder="YYYY-MM-DD"
          onChange={(v) => onChange({ ...profile, birthDate: v })}
          type="date"
        />
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-zlaya-mute">
        <InfoIcon size={13} className="mt-0.5 shrink-0 text-zlaya-mute" />
        <span>
          As informações do perfil ajudam a Zlaya a oferecer respostas personalizadas e
          dentro da faixa etária do seu bebê.
        </span>
      </p>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  icon,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  icon?: ReactNode;
}) {
  const isDate = type === 'date';

  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="block min-h-[2.25rem] text-[10px] font-semibold uppercase leading-tight tracking-wider text-zlaya-mute">
        {label}
      </span>
      <span className="relative block">
        {icon && (
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-zlaya-mute">
            {icon}
          </span>
        )}
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full min-w-0 rounded-lg border border-zlaya-border bg-zlaya-panel2/60 py-2 text-sm text-zlaya-text placeholder:text-zlaya-mute focus:border-zlaya-accent/60 focus:bg-zlaya-panel focus:outline-none focus:ring-4 focus:ring-zlaya-accent/15 ${
            icon ? 'pl-8 pr-2.5' : 'px-2.5'
          } ${isDate ? '[&::-webkit-calendar-picker-indicator]:opacity-60' : ''}`}
        />
      </span>
    </label>
  );
}
