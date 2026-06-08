'use client';

import { BabyProfile } from '@/lib/api';

type Props = {
  profile: BabyProfile;
  onChange: (next: BabyProfile) => void;
  ageBandLabel?: string | null;
  pilotActive?: boolean;
};

export function BabyProfileCard({ profile, onChange, ageBandLabel, pilotActive }: Props) {
  return (
    <section className="rounded-xl border border-zlaya-border bg-zlaya-panel p-4 shadow-soft">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zlaya-mute">
          Perfil do bebê
        </h2>
        {ageBandLabel && (
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${
              pilotActive
                ? 'border-zlaya-ok/30 bg-zlaya-ok/10 text-zlaya-ok'
                : 'border-zlaya-warn/30 bg-zlaya-warn/10 text-zlaya-warn'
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
          onChange={(v) => onChange({ ...profile, motherName: v })}
        />
        <Field
          label="Nome do bebê"
          value={profile.babyName || ''}
          placeholder="Lara"
          onChange={(v) => onChange({ ...profile, babyName: v })}
        />
        <Field
          label="Idade (dias)"
          value={profile.ageDays?.toString() ?? ''}
          placeholder="17"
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

      <p className="mt-3 text-[11px] leading-relaxed text-zlaya-mute">
        A faixa etária é calculada pelo backend a partir da idade exata.
        O piloto atual está limitado à faixa <span className="text-zlaya-text">RN (0–28 dias)</span>.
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
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] uppercase tracking-wider text-zlaya-mute">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-zlaya-border bg-zlaya-bg px-2.5 py-2 text-sm text-zlaya-text placeholder:text-zlaya-mute focus:border-zlaya-accent focus:outline-none focus:ring-1 focus:ring-zlaya-accent"
      />
    </label>
  );
}
