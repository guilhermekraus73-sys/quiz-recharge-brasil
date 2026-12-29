import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/public/wiinpay/webhook')({
  server: { handlers: { POST: async ({ request }) => {
    // Wiinpay notices are unsigned. Never trust the posted status or amount:
    // the order or payment id only triggers a lookup of a known charge with the merchant's own key.
    const body: unknown = await request.json().catch(() => null);
    try {
      const { confirmWiinpayPayment, wiinpayNoticeId } = await import('@/lib/wiinpay.server');
      await confirmWiinpayPayment({ orderId: new URL(request.url).searchParams.get('order'), paymentId: wiinpayNoticeId(body) }, { strict: true });
      return Response.json({ received: true });
    } catch (error) {
      console.error('Wiinpay notification failed', error instanceof Error ? error.message : 'unknown');
      return Response.json({ error: 'Não foi possível verificar o pagamento.' }, { status: 500 });
    }
  } } },
});
