import { createFileRoute } from '@tanstack/react-router';
import BrRecharge from '@/components/br/BrRecharge';
import { brMeta } from '@/lib/br-meta';
export const Route = createFileRoute('/br/recarga')({ head: () => brMeta('Recarga CP em reais — COD Mobile Brasil', 'Pacotes Operador, Elite, Comandante e Black Ops a partir de R$ 29,90, com bônus em dobro e pagamento Pix.'), component: BrRecharge });