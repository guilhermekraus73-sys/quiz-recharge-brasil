import { createServerFn } from '@tanstack/react-start';
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { checkoutSchema, orderAccessSchema } from './br-checkout-schema';
import { getBrPackage } from '@/data/br-packages';

export const createBrPix = createServerFn({ method: 'POST' })
  .inputValidator(input => checkoutSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { accessHash, mpRequest, mpPaymentSchema, mpPixCode, mpProviderId, mpNotificationUrl, mpExpiration, MpError } = await import('./mercadopago.server');
    const pkg = getBrPackage(data.packageId);
    const hash = await accessHash(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const existing = await supabaseAdmin.from('br_pix_orders').select('id,access_hash,pix_code,status,amount,expires_at,package_id').eq('id', data.orderId).maybeSingle();
    if (existing.error) throw new Error('Não foi possível consultar o pedido.');
    if (existing.data) {
      if (existing.data.access_hash !== hash || existing.data.package_id !== data.packageId) throw new Error('Acesso ao pedido não autorizado.');
      if (!existing.data.pix_code) throw new Error('A cobrança anterior ainda não foi concluída. Não gere outro Pix; aguarde e consulte o pedido.');
      return { orderId: existing.data.id, code: existing.data.pix_code, status: existing.data.status, amount: existing.data.amount, expiresAt: existing.data.expires_at };
    }
    // Reserve before contacting Mercado Pago; the idempotency key is built from the order id.
    const expires = new Date(Date.now() + 3600000);
    const inserted = await supabaseAdmin.from('br_pix_orders').insert({ id: data.orderId, access_hash: hash, package_id: pkg.id, amount: pkg.amount, player_id: data.playerId, expires_at: expires.toISOString(), utm: data.utm ?? {} });
    // Only a duplicate id means the order was already requested; any other failure reserved nothing and is retryable.
    if (inserted.error) { if (inserted.error.code === '23505') throw new Error('Pedido já solicitado. Aguarde antes de tentar novamente.'); console.error('br order reservation failed', inserted.error.code, inserted.error.message); throw new Error('Não foi possível registrar o pedido. Tente novamente.'); }
    const [firstName, ...rest] = data.name.trim().split(/\s+/);
    let payload: unknown;
    try {
      // Payer details go to Mercado Pago only; none are stored here.
      payload = await mpRequest('v1/payments', { method: 'POST', idempotencyKey: `pix-${data.orderId}-1`, body: {
        transaction_amount: pkg.amount / 100, payment_method_id: 'pix',
        description: 'Método COD',
        external_reference: data.orderId,
        notification_url: mpNotificationUrl(new URL(getRequest().url).hostname),
        date_of_expiration: mpExpiration(expires),
        payer: { email: data.email, first_name: firstName ?? data.name, ...(rest.length ? { last_name: rest.join(' ') } : {}), identification: { type: 'CPF', number: data.cpf } },
        metadata: { player_id: data.playerId, ...(data.utm ?? {}) },
      } });
    } catch (error) {
      // A 4xx (or missing configuration) means no charge was created, so this reservation can be retried safely.
      if (error instanceof MpError && error.status < 500) await supabaseAdmin.from('br_pix_orders').update({ status: 'ERROR', updated_at: new Date().toISOString() }).eq('id', data.orderId).is('provider_id', null);
      throw error;
    }
    const result = mpPaymentSchema.parse(payload);
    const code = mpPixCode(result);
    const saved = await supabaseAdmin.from('br_pix_orders').update({ provider_id: mpProviderId(result.id), pix_code: code, status: 'PENDING', updated_at: new Date().toISOString() }).eq('id', data.orderId).eq('access_hash', hash);
    if (saved.error) throw new Error('A cobrança foi solicitada, mas não pôde ser salva. Não tente gerar outro Pix.');
    // A generated Pix is reported as awaiting payment; buyer details come from this request and are not stored.
    const { notifyUtmifySaleSafely } = await import('./utmify.server');
    await notifyUtmifySaleSafely({ orderId: data.orderId, status: 'PENDING', paymentMethod: 'pix', customer: { name: data.name, email: data.email, phone: data.phone, document: data.cpf } });
    if (!code) throw new Error('O Mercado Pago não retornou o código Pix. Aguarde e consulte o pedido antes de tentar novamente.');
    return { orderId: data.orderId, code, status: 'PENDING', amount: pkg.amount, expiresAt: expires.toISOString() };
  });

/** Polled by the checkout: Mercado Pago for Pix, Cakto for card orders and Pix created before the switch. */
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
      // The answer to the create request may have been lost: look the charge up by the order id.
      const search = mpSearchSchema.parse(await mpRequest(`v1/payments/search?external_reference=${encodeURIComponent(order.id)}&sort=date_created&criteria=desc`));
      const payment = search.results.find(item => item.external_reference === order.id && item.payment_method_id === 'pix');
      const code = payment ? mpPixCode(payment) : null;
      if (!payment || !code) throw new Error('Cobrança ainda não disponível. Aguarde antes de tentar novamente.');
      const saved = await supabaseAdmin.from('br_pix_orders').update({ provider_id: mpProviderId(payment.id), pix_code: code, status: 'PENDING', updated_at: new Date().toISOString() }).eq('id', order.id).is('provider_id', null);
      if (saved.error) throw new Error('Não foi possível atualizar o pagamento.');
      return view((await confirmMpPayment(String(payment.id))) ?? 'PENDING', code);
    }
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
