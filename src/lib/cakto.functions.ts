import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { cardCheckoutSchema } from './br-checkout-schema';
import { getBrPackage } from '@/data/br-packages';

// The SDK only needs the public client id; card data is tokenized in the browser.
export const getCaktoSdkConfig = createServerFn({ method: 'GET' }).handler(async () => ({ clientId: process.env['CAKTO_CLIENT_ID'] ?? '' }));

export const createBrCard = createServerFn({ method: 'POST' })
  .inputValidator(input => cardCheckoutSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { accessHash, caktoRequest, caktoCardSchema, caktoOrderSchema, verifiedCaktoStatus, caktoFeeInCents, CaktoTokenError } = await import('./cakto.server');
    const pkg = getBrPackage(data.packageId);
    if (!pkg.caktoOfferId) throw new Error('Este pacote ainda não está disponível para cartão.');
    const hash = await accessHash(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    // Reserve first; the order id is the idempotency key, so a retry never charges twice.
    const inserted = await supabaseAdmin.from('br_pix_orders').insert({ id: data.orderId, access_hash: hash, package_id: pkg.id, amount: pkg.amount, player_id: data.playerId, expires_at: new Date(Date.now() + 3600000).toISOString(), utm: data.utm ?? {} });
    // Only a duplicate id means the order was already requested; any other failure reserved nothing and is retryable.
    if (inserted.error) { if (inserted.error.code === '23505') throw new Error('Pedido já solicitado. Aguarde antes de tentar novamente.'); console.error('br order reservation failed', inserted.error.code, inserted.error.message); throw new Error('Não foi possível registrar o pedido. Tente novamente.'); }
    const utm = data.utm ?? {};
    const metadata = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'sck'].filter(k => utm[k]).map(k => [k, utm[k]]));
    let payload: unknown;
    try {
      payload = await caktoRequest('/payments/', {
        paymentMethod: 'credit_card',
        customer: { name: data.name, email: data.email, phone: `55${data.phone}`, fingerprint: `br_${data.orderId}`, docType: 'cpf', docNumber: data.cpf },
        items: [{ offerId: pkg.caktoOfferId, quantity: 1 }],
        card: { token: data.cardToken }, installments: 1,
        antifraud_profiling_attempt_reference: data.antifraudRef,
        ...(Object.keys(metadata).length ? { metadata } : {}),
      }, data.orderId);
    } catch (error) {
      if (error instanceof CaktoTokenError) await supabaseAdmin.from('br_pix_orders').update({ status: 'ERROR', updated_at: new Date().toISOString() }).eq('id', data.orderId).is('provider_id', null);
      throw error;
    }
    const result = caktoCardSchema.parse(payload);
    let status = 'REFUSED';
    let paidAt: string | null = null;
    let gatewayFeeInCents: number | undefined;
    if (result.status === 'paid') {
      // Confirm against Cakto's own order record before trusting "paid".
      const provider = caktoOrderSchema.parse(await caktoRequest(`/orders/${encodeURIComponent(result.id)}/`));
      status = verifiedCaktoStatus(provider, { provider_id: result.id, amount: pkg.amount, expires_at: null }, 'credit_card');
      paidAt = provider.paidAt ?? new Date().toISOString();
      gatewayFeeInCents = caktoFeeInCents(provider);
    }
    const updatedAt = new Date().toISOString();
    await supabaseAdmin.from('br_pix_orders').update({ provider_id: result.id, status, updated_at: updatedAt, ...(paidAt ? { paid_at: paidAt } : {}) }).eq('id', data.orderId).eq('access_hash', hash);
    const { notifyUtmifySaleSafely } = await import('./utmify.server');
    await notifyUtmifySaleSafely({
      orderId: data.orderId, status, paymentMethod: 'credit_card',
      customer: { name: data.name, email: data.email, phone: data.phone, document: data.cpf },
      ...(gatewayFeeInCents !== undefined ? { gatewayFeeInCents } : {}),
    });
    return { orderId: data.orderId, code: null, status, amount: pkg.amount, expiresAt: null };
  });
