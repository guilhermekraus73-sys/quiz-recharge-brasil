import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/public/mercadopago-webhook')({
  server: { handlers: { POST: async ({ request }) => {
    // Notifications are unsigned: they only trigger a lookup of the payment with the merchant's own credentials.
    const query = new URL(request.url).searchParams;
    const id = query.get('type') === 'payment' ? query.get('data.id') : query.get('topic') === 'payment' ? query.get('id') : null;
    if (!id || !/^\d{1,20}$/.test(id)) return Response.json({ received: true });
    try {
      const { confirmMpPayment } = await import('@/lib/mercadopago.server');
      await confirmMpPayment(id);
      return Response.json({ received: true });
    } catch (error) {
      console.error('Mercado Pago notification failed', error instanceof Error ? error.message : 'unknown');
      return Response.json({ error: 'Não foi possível verificar o pagamento.' }, { status: 500 });
    }
  } } },
});
