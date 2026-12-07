import { createFileRoute } from '@tanstack/react-router';
import MetodoCod from '@/components/MetodoCod';
import { brMeta } from '@/lib/br-meta';

export const Route = createFileRoute('/')({
  head: () => ({
    ...brMeta('Método COD — Guia de CP, caixas e patente no COD Mobile', 'O guia que ensina a juntar CP, abrir caixas do jeito certo e subir de patente no Call of Duty Mobile. Escolha entre 3 planos.'),
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Rajdhani:wght@400;500;600;700&display=swap' },
    ],
  }),
  component: MetodoCod,
});
