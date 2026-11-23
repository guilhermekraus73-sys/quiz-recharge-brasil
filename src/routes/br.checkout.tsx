import { createFileRoute } from '@tanstack/react-router';
import BrCheckout from '@/components/br/BrCheckout';
import { brMeta } from '@/lib/br-meta';
import { z } from 'zod';
export const Route = createFileRoute('/br/checkout')({
  validateSearch: input => ({ pacote: z.coerce.number().int().min(1).max(4).catch(1).parse(input['pacote']) }),
  head: () => brMeta('Pagamento seguro — COD Mobile Brasil', 'Finalize seu pedido de CP em reais com pagamento seguro.'),
  component: () => { const { pacote } = Route.useSearch(); return <BrCheckout packageId={pacote} />; },
});