import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

export const Route = createFileRoute('/api/public/freepay/webhook')({
  server: { handlers: { POST: async ({ request }) => {
    // Freepay documents no webhook signature. Never trust the posted status/amount:
    // identify a known transaction and re-fetch it using merchant credentials.
    const payload = z.object({ Id: z.string().min(1).max(100) }).safeParse(await request.json().catch(() => null));
    if (!payload.success) return Response.json({ error: 'Evento inválido.' }, { status: 400 });
    const appKey = process.env['LOVABLE_API_KEY'];
    const connectionKey = process.env['UDC_FREEPAY_BRASIL_API_KEY'];
    if (!appKey || !connectionKey) return Response.json({ error: 'Serviço indisponível.' }, { status: 503 });
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('br_pix_orders').select('id,provider_id,amount').eq('provider_id', payload.data.Id).maybeSingle();
    if (result.error) return Response.json({ error: 'Serviço indisponível.' }, { status: 503 });
    if (!result.data) return Response.json({ received: true });
    try {
      const { freepayRequest, providerTransactionSchema, verifiedPaymentStatus } = await import('@/lib/freepay.server');
      const provider = providerTransactionSchema.parse(await freepayRequest(`/v1/payment-transaction/info/${encodeURIComponent(payload.data.Id)}`, { appKey, connectionKey }));
      const status = verifiedPaymentStatus(provider, result.data);
      const saved = await supabaseAdmin.from('br_pix_orders').update({ status, updated_at: new Date().toISOString() }).eq('id', result.data.id);
      if (saved.error) throw new Error('Update failed');
      return Response.json({ received: true });
    } catch {
      return Response.json({ error: 'Não foi possível verificar o pagamento.' }, { status: 502 });
    }
  } } },
});