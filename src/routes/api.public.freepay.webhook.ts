import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

export const Route = createFileRoute('/api/public/freepay/webhook')({
  server: { handlers: { POST: async ({ request }) => {
    // Freepay documents no webhook signature. Never trust the posted status/amount:
    // the id only triggers a lookup of a known transaction with the merchant's own credentials.
    const payload = z.object({ Id: z.string().min(1).max(100) }).safeParse(await request.json().catch(() => null));
    if (!payload.success) return Response.json({ received: true });
    try {
      const { confirmFreepayPayment } = await import('@/lib/freepay.server');
      await confirmFreepayPayment(payload.data.Id, { waitForLimit: true });
      return Response.json({ received: true });
    } catch (error) {
      console.error('Freepay notification failed', error instanceof Error ? error.message : 'unknown');
      return Response.json({ error: 'Não foi possível verificar o pagamento.' }, { status: 500 });
    }
  } } },
});
