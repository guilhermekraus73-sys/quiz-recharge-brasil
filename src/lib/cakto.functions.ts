import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { checkoutSchema, cardCheckoutSchema, orderAccessSchema } from './br-checkout-schema';
import { getBrPackage } from '@/data/br-packages';

export const createBrPix = createServerFn({ method: 'POST' })
  .inputValidator(input => checkoutSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { accessHash, caktoRequest, caktoPixSchema, CaktoTokenError } = await import('./cakto.server');
    const pkg = getBrPackage(data.packageId);
    if (!pkg.caktoOfferId) throw new Error('Este pacote ainda não está disponível para Pix.');
    const hash = await accessHash(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const existing = await supabaseAdmin.from('br_pix_orders').select('id,access_hash,pix_code,status,amount,expires_at,package_id').eq('id', data.orderId).maybeSingle();
    if (existing.error) throw new Error('Não foi possível consultar o pedido.');
    if (existing.data) {
      if (existing.data.access_hash !== hash || existing.data.package_id !== data.packageId) throw new Error('Acesso ao pedido não autorizado.');
      if (!existing.data.pix_code) throw new Error('A cobrança anterior ainda não foi concluída. Não gere outro Pix; aguarde e consulte o pedido.');
      return { orderId: existing.data.id, code: existing.data.pix_code, status: existing.data.status, amount: existing.data.amount, expiresAt: existing.data.expires_at };
    }
    // Reserve before contacting Cakto; the order id doubles as the idempotency key.
    const inserted = await supabaseAdmin.from('br_pix_orders').insert({ id: data.orderId, access_hash: hash, package_id: pkg.id, amount: pkg.amount, player_id: data.playerId, expires_at: new Date(Date.now() + 3600000).toISOString() });
    // Only a duplicate id means the order was already requested; any other failure reserved nothing and is retryable.
    if (inserted.error) { if (inserted.error.code === '23505') throw new Error('Pedido já solicitado. Aguarde antes de tentar novamente.'); console.error('br order reservation failed', inserted.error.code, inserted.error.message); throw new Error('Não foi possível registrar o pedido. Tente novamente.'); }
    const utm = data.utm ?? {};
    const metadata = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'sck'].filter(k => utm[k]).map(k => [k, utm[k]]));
    let payload: unknown;
    try {
      payload = await caktoRequest('/payments/', {
        paymentMethod: 'pix',
        customer: { name: data.name, email: data.email, phone: `55${data.phone}`, fingerprint: `br_${data.orderId}`, docType: 'cpf', docNumber: data.cpf },
        items: [{ offerId: pkg.caktoOfferId, quantity: 1 }],
        ...(Object.keys(metadata).length ? { metadata } : {}),
      }, data.orderId);
    } catch (error) {
      // Token failures happen before any charge is sent, so this reservation can be retried safely.
      if (error instanceof CaktoTokenError) await supabaseAdmin.from('br_pix_orders').update({ status: 'ERROR', updated_at: new Date().toISOString() }).eq('id', data.orderId).is('provider_id', null);
      throw error;
    }
    const result = caktoPixSchema.parse(payload);
    const expiresAt = result.pix.expirationDate ? new Date(result.pix.expirationDate.replace(' ', 'T')).toISOString() : new Date(Date.now() + 3600000).toISOString();
    const saved = await supabaseAdmin.from('br_pix_orders').update({ provider_id: result.id, pix_code: result.pix.qrCode, status: 'PENDING', expires_at: expiresAt, updated_at: new Date().toISOString() }).eq('id', data.orderId).eq('access_hash', hash);
    if (saved.error) throw new Error('A cobrança foi solicitada, mas não pôde ser salva. Não tente gerar outro Pix.');
    return { orderId: data.orderId, code: result.pix.qrCode, status: 'PENDING', amount: pkg.amount, expiresAt };
  });

export const checkBrPix = createServerFn({ method: 'POST' })
  .inputValidator(input => orderAccessSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { accessHash, caktoRequest, caktoOrderSchema, verifiedCaktoStatus } = await import('./cakto.server');
    const hash = await accessHash(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('br_pix_orders').select('id,amount,provider_id,pix_code,status,expires_at').eq('id', data.orderId).eq('access_hash', hash).maybeSingle();
    if (result.error || !result.data) throw new Error('Pedido não encontrado ou acesso não autorizado.');
    const order = result.data;
    if (!order.provider_id) {
      if (order.status === 'ERROR') return { orderId: order.id, code: null, status: order.status, amount: order.amount, expiresAt: order.expires_at };
      throw new Error('Cobrança ainda não disponível. Aguarde antes de tentar novamente.');
    }
    if (order.status === 'PAID') return { orderId: order.id, code: order.pix_code, status: order.status, amount: order.amount, expiresAt: order.expires_at };
    const provider = caktoOrderSchema.parse(await caktoRequest(`/orders/${encodeURIComponent(order.provider_id)}/`));
    const status = verifiedCaktoStatus(provider, order, order.pix_code ? 'pix' : 'credit_card');
    const saved = await supabaseAdmin.from('br_pix_orders').update({ status, updated_at: new Date().toISOString() }).eq('id', order.id);
    if (saved.error) throw new Error('Não foi possível atualizar o pagamento.');
    return { orderId: order.id, code: order.pix_code, status, amount: order.amount, expiresAt: order.expires_at };
  });

// The SDK only needs the public client id; card data is tokenized in the browser.
export const getCaktoSdkConfig = createServerFn({ method: 'GET' }).handler(async () => ({ clientId: process.env['CAKTO_CLIENT_ID'] ?? '' }));

export const createBrCard = createServerFn({ method: 'POST' })
  .inputValidator(input => cardCheckoutSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { accessHash, caktoRequest, caktoCardSchema, caktoOrderSchema, verifiedCaktoStatus, CaktoTokenError } = await import('./cakto.server');
    const pkg = getBrPackage(data.packageId);
    if (!pkg.caktoOfferId) throw new Error('Este pacote ainda não está disponível para cartão.');
    const hash = await accessHash(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    // Reserve first; the order id is the idempotency key, so a retry never charges twice.
    const inserted = await supabaseAdmin.from('br_pix_orders').insert({ id: data.orderId, access_hash: hash, package_id: pkg.id, amount: pkg.amount, player_id: data.playerId, expires_at: new Date(Date.now() + 3600000).toISOString() });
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
    if (result.status === 'paid') {
      // Confirm against Cakto's own order record before trusting "paid".
      const provider = caktoOrderSchema.parse(await caktoRequest(`/orders/${encodeURIComponent(result.id)}/`));
      status = verifiedCaktoStatus(provider, { provider_id: result.id, amount: pkg.amount, expires_at: null }, 'credit_card');
    }
    await supabaseAdmin.from('br_pix_orders').update({ provider_id: result.id, status, updated_at: new Date().toISOString() }).eq('id', data.orderId).eq('access_hash', hash);
    return { orderId: data.orderId, code: null, status, amount: pkg.amount, expiresAt: null };
  });
