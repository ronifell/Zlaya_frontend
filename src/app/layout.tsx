import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Zlaya · Pilot RN (0–28 dias)',
  description:
    'Console de validação técnica da Zlaya — IA conversacional do Método Eliana Dias (piloto RN).',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
