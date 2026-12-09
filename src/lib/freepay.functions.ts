import { createServerFn } from '@tanstack/react-start';
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { checkoutSchema } from './br-checkout-schema';
import { getBrPackage } from '@/data/br-packages';

/** Generates the BR checkout Pix on Freepay. Polling lives in checkBrPix (mercadopago.functions.ts). */
export const createBrPix = createServerFn({ method: 'POST' })
  .inputValidator(input => checkoutSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { accessHash, freepayRequest, providerTransactionSchema, extractPixCode, freepayProviderId, freepayPostbackUrl, FreepayError } = await import('./freepay.server');
    const pkg = getBrPackage(data.packageId);
    const hash = await accessHash(data.token);
    // Guest orders use a random capability; no table access is granted to visitors.
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const existing = await supabaseAdmin.from('br_pix_orders').select('id,access_hash,pix_code,status,amount,expires_at,package_id').eq('id', data.orderId).maybeSingle();
    if (existing.error) throw new Error('Não foi possível consultar o pedido.');
    if (existing.data) {
      if (existing.data.access_hash !== hash || existing.data.package_id !== data.packageId) throw new Error('Acesso ao pedido não autorizado.');
      if (!existing.data.pix_code) throw new Error('A cobrança anterior ainda não foi concluída. Não gere outro Pix; aguarde e consulte o pedido.');
      return { orderId: existing.data.id, code: existing.data.pix_code, status: existing.data.status, amount: existing.data.amount, expiresAt: existing.data.expires_at };
    }
    // Reserve before contacting Freepay; its Pix lasts one day (the shortest it offers).
    const expiresAt = new Date(Date.now() + 86400000).toISOString();
    const inserted = await supabaseAdmin.from('br_pix_orders').insert({ id: data.orderId, access_hash: hash, package_id: pkg.id, amount: pkg.amount, player_id: data.playerId, expires_at: expiresAt, utm: data.utm ?? {} });
    // Only a duplicate id means the order was already requested; any other failure reserved nothing and is retryable.
    if (inserted.error) { if (inserted.error.code === '23505') throw new Error('Pedido já solicitado. Aguarde antes de tentar novamente.'); console.error('br order reservation failed', inserted.error.code, inserted.error.message); throw new Error('Não foi possível registrar o pedido. Tente novamente.'); }
    const url = new URL(getRequest().url);
    let payload: unknown;
    try {
      // Payer details go to Freepay only; none are stored here.
      payload = await freepayRequest('/v1/payment-transaction/create', {
        amount: pkg.amount, payment_method: 'pix', external_ref: data.orderId,
        postback_url: freepayPostbackUrl(url.hostname),
        customer: { name: data.name, email: data.email, phone: data.phone, document: { type: 'cpf', number: data.cpf } },
        items: [{ title: 'Método COD', unit_price: pkg.amount, quantity: 1, tangible: false }],
        pix: { expires_in_days: 1 },
        metadata: { order_id: data.orderId, player_id: data.playerId, buyer_name: data.name, buyer_email: data.email, checkout_url: `${url.origin}/br/checkout`, ...(data.utm ?? {}) },
      });
    } catch (error) {
      // A refusal (or missing configuration) means no charge was created, so this reservation can be retried safely.
      if (error instanceof FreepayError && error.status < 500) await supabaseAdmin.from('br_pix_orders').update({ status: 'ERROR', updated_at: new Date().toISOString() }).eq('id', data.orderId).is('provider_id', null);
      throw error;
    }
    const result = providerTransactionSchema.parse(payload);
    if (result.amount !== pkg.amount) throw new Error('Valor da cobrança divergente.');
    const code = extractPixCode(result.pix);
    const status = result.status.toUpperCase() === 'PENDING' ? 'PENDING' : 'ERROR';
    const saved = await supabaseAdmin.from('br_pix_orders').update({ provider_id: freepayProviderId(result.id), pix_code: code, status, updated_at: new Date().toISOString() }).eq('id', data.orderId).eq('access_hash', hash);
    if (saved.error) throw new Error('A cobrança foi solicitada, mas não pôde ser salva. Não tente gerar outro Pix.');
    if (status === 'PENDING') {
      // A generated Pix is reported as awaiting payment; buyer details come from this request and are not stored.
      const { notifyUtmifySaleSafely } = await import('./utmify.server');
      await notifyUtmifySaleSafely({ orderId: data.orderId, status: 'PENDING', paymentMethod: 'pix', customer: { name: data.name, email: data.email, phone: data.phone, document: data.cpf } });
      if (!code) throw new Error('A Freepay não retornou o código Pix. Aguarde e consulte o pedido antes de tentar novamente.');
    }
    return { orderId: data.orderId, code, status, amount: pkg.amount, expiresAt };
  });
