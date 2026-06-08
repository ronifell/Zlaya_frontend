type Props = { route?: string | null; kind?: string };

const ROUTE_META: Record<
  string,
  { label: string; classes: string; description: string }
> = {
  answer_directly: {
    label: 'Resposta direta',
    classes: 'bg-zlaya-ok/10 text-zlaya-ok border-zlaya-ok/30',
    description: 'Caminho 1 — base validada e confiança suficiente.',
  },
  ask_more_context: {
    label: 'Pedir mais contexto',
    classes: 'bg-zlaya-accent2/10 text-zlaya-accent2 border-zlaya-accent2/30',
    description: 'Caminho 2 — investigação antes de concluir.',
  },
  forward_to_lesson: {
    label: 'Encaminhar para aula',
    classes: 'bg-zlaya-accent/10 text-zlaya-accent border-zlaya-accent/30',
    description: 'Caminho 3 — conteúdo interno é o melhor caminho.',
  },
  fallback: {
    label: 'Fallback',
    classes: 'bg-zlaya-warn/10 text-zlaya-warn border-zlaya-warn/30',
    description: 'Caminho 4 — confiança insuficiente, sem improvisar.',
  },
  recommend_professional: {
    label: 'Avaliação profissional',
    classes: 'bg-zlaya-danger/10 text-zlaya-danger border-zlaya-danger/30',
    description: 'Caminho 5 — sinais clínicos de alerta.',
  },
  interrupt_unsafe: {
    label: 'Resposta interrompida',
    classes: 'bg-zlaya-danger/15 text-zlaya-danger border-zlaya-danger/30',
    description: 'Caminho 6 — bloqueio por regra metodológica.',
  },
  route_to_human_support: {
    label: 'Suporte humano',
    classes: 'bg-zlaya-warn/10 text-zlaya-warn border-zlaya-warn/30',
    description: 'Caminho 7 — fora da base validada.',
  },
};

export function RouteBadge({ route, kind }: Props) {
  const key = route || (kind ? mapKindToRoute(kind) : '');
  const meta = ROUTE_META[key] || {
    label: route || kind || '—',
    classes: 'bg-zlaya-panel2 text-zlaya-mute border-zlaya-border',
    description: '',
  };
  return (
    <span
      title={meta.description}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${meta.classes}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {meta.label}
    </span>
  );
}

function mapKindToRoute(kind: string) {
  switch (kind) {
    case 'answer':                  return 'answer_directly';
    case 'ask_more_context':        return 'ask_more_context';
    case 'forward_to_lesson':       return 'forward_to_lesson';
    case 'fallback':                return 'fallback';
    case 'recommend_professional':  return 'recommend_professional';
    case 'interrupt_unsafe':        return 'interrupt_unsafe';
    case 'route_to_human_support':  return 'route_to_human_support';
    default:                        return '';
  }
}
