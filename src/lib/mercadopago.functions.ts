import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { orderAccessSchema } from './br-checkout-schema';

/** Polled by the checkout: Wiinpay for Pix (`wp:`), Freepay (`fp:`) and Mercado Pago for earlier Pix (`mp:`), Cakto for cards and the oldest Pix. */
export const checkBrPix = createServerFn({ method: 'POST' })
  .inputValidator(input => orderAccessSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { accessHash, mpRequest, mpSearchSchema, mpPixCode, mpProviderId, confirmMpPayment } = await import('./mercadopago.server');
    const hash = await accessHash(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('br_pix_orders').select('id,amount,provider_id,pix_code,status,expires_at,paid_at,refunded_at').eq('id', data.orderId).eq('access_hash', hash).maybeSingle();
    if (result.error || !result.data) throw new Error('Pedido não encontrado ou acesso não autorizado.');
    const order = result.data;
    const view = (status: string, code = order.pix_code) => ({ orderId: order.id, code, status, amount: order.amount, expiresAt: order.expires_at });
    if (!order.provider_id) {
      if (order.status === 'ERROR') return view('ERROR', null);
      // Past its validity an unanswered request can no longer be paid, so the buyer may start over.
      if (order.expires_at && new Date(order.expires_at).getTime() < Date.now()) return view('EXPIRED', null);
      // The answer to the create request may have been lost: look the charge up by the order id.
      const search = mpSearchSchema.parse(await mpRequest(`v1/payments/search?external_reference=${encodeURIComponent(order.id)}&sort=date_created&criteria=desc`));
      const payment = search.results.find(item => item.external_reference === order.id && item.payment_method_id === 'pix');
      const code = payment ? mpPixCode(payment) : null;
      if (!payment || !code) throw new Error('Cobrança ainda não disponível. Aguarde antes de tentar novamente.');
      const saved = await supabaseAdmin.from('br_pix_orders').update({ provider_id: mpProviderId(payment.id), pix_code: code, status: 'PENDING', updated_at: new Date().toISOString() }).eq('id', order.id).is('provider_id', null);
      if (saved.error) throw new Error('Não foi possível atualizar o pagamento.');
      return view((await confirmMpPayment(String(payment.id))) ?? 'PENDING', code);
    }
    if (order.provider_id.startsWith('fp:')) { const { confirmFreepayPayment } = await import('./freepay.server'); return view((await confirmFreepayPayment(order.provider_id.slice(3))) ?? order.status); }
    if (order.provider_id.startsWith('wp:')) { const { confirmWiinpayPayment } = await import('./wiinpay.server'); return view((await confirmWiinpayPayment({ orderId: order.id })) ?? order.status); }
    if (order.provider_id.startsWith('mp:')) return view((await confirmMpPayment(order.provider_id.slice(3))) ?? order.status);
    const { caktoRequest, caktoOrderSchema, verifiedCaktoStatus, caktoCustomer, caktoFeeInCents } = await import('./cakto.server');
    const provider = caktoOrderSchema.parse(await caktoRequest(`/orders/${encodeURIComponent(order.provider_id)}/`));
    const status = verifiedCaktoStatus(provider, order, order.pix_code ? 'pix' : 'credit_card');
    const now = new Date().toISOString();
    const saved = await supabaseAdmin.from('br_pix_orders').update({
      status, updated_at: now,
      ...(status === 'PAID' ? { paid_at: provider.paidAt ?? order.paid_at ?? now } : {}),
      ...(status === 'REFUNDED' || status === 'CHARGEBACK' ? { refunded_at: provider.refundedAt ?? order.refunded_at ?? now } : {}),
    }).eq('id', order.id);
    if (saved.error) throw new Error('Não foi possível atualizar o pagamento.');
    const gatewayFeeInCents = caktoFeeInCents(provider);
    const { notifyUtmifySaleSafely } = await import('./utmify.server');
    // Awaiting-payment is reported once, when the Pix is generated, not on every poll.
    if (status !== 'PENDING') await notifyUtmifySaleSafely({
      orderId: order.id, status, customer: caktoCustomer(provider), paymentMethod: order.pix_code ? 'pix' : 'credit_card',
      ...(gatewayFeeInCents !== undefined ? { gatewayFeeInCents } : {}),
    });
    return view(status);
  });
