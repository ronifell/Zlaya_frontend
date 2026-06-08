# Zlaya RN MVP — Frontend

Console de validação técnica da Zlaya (Next.js 14 + Tailwind), pensado para:

- enviar perguntas reais e cenários críticos
- inspecionar **cada decisão** do pipeline (intenção, retrieval, caminho, fallback, segurança)
- consultar a auditoria de turnos
- demonstrar a integração via endpoint REST que o app móvel consumirá

## Stack

- Next.js 14 (App Router, TypeScript)
- React 18
- TailwindCSS

## Setup

```bash
cd frontend
npm install
cp .env.example .env.local        # opcional: ajuste NEXT_PUBLIC_BACKEND_URL
npm run dev
# → http://localhost:3000
```

O frontend faz proxy de `/api/zlaya/*` para o backend (`http://localhost:4000` por padrão) via `next.config.mjs`, então o navegador só conversa com o Next.

## Funcionalidades

### `/` — Chat de validação

- Card de perfil do bebê (mãe, bebê, idade em dias / data de nascimento). A faixa etária é exibida em tempo real e o piloto é destacado como ativo quando a faixa é RN.
- Cenários sugeridos (one-click) cobrindo casos críticos.
- Bolhas de mensagem da Zlaya exibindo:
  - badge do **caminho operacional** escolhido
  - intenção classificada + confiança
  - confiança do RAG + similaridade do top chunk
  - aulas internas sugeridas (quando o caminho aponta para conteúdo)
  - rascunho bloqueado pelo guard pós-geração (Caminho 6), quando aplicável
- Drawer "Trace da decisão" com a pipeline completa por turno: idade, intenção, red flags, recuperação (com chunks + similaridade), decisão, guard e resposta final.

### `/admin/audit` — Auditoria

- Lista os últimos 100 turnos com badges, métricas e expansão dos chunks recuperados.
- Filtros por caminho operacional (todos / direct / ask_more_context / forward_to_lesson / fallback / recommend_professional / interrupt_unsafe / route_to_human_support).
- Cabeçalho com snapshot de configuração (LLM, modelo, embedding, faixa ativa, min. confiança).
- Cartões agregados: total de turnos, respostas diretas, soft-fail (fallback/interrupt), escalonamentos (clínico/humano).

## Estrutura

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                # chat principal
│   │   ├── admin/audit/page.tsx    # auditoria
│   │   └── globals.css
│   ├── components/
│   │   ├── BabyProfileCard.tsx
│   │   ├── ChatComposer.tsx
│   │   ├── InspectorDrawer.tsx
│   │   ├── LessonCard.tsx
│   │   ├── MessageBubble.tsx
│   │   └── RouteBadge.tsx
│   └── lib/api.ts                  # cliente do backend
├── tailwind.config.ts
├── postcss.config.mjs
├── next.config.mjs
├── tsconfig.json
└── package.json
```
