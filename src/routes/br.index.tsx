import { createFileRoute } from '@tanstack/react-router';
import BrQuiz from '@/components/br/BrQuiz';
import { brMeta } from '@/lib/br-meta';
export const Route = createFileRoute('/br/')({
  head: () => ({ ...brMeta('Desafio COD Mobile — Brasil', 'Responda ao quiz de COD Mobile e descubra pacotes de CP com bônus em dobro.'), links: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700&family=Rajdhani:wght@400;500;600;700&display=swap' }] }),
  component: BrQuiz,
});