import { createServerFn } from '@tanstack/react-start';
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { checkoutSchema, orderAccessSchema } from './br-checkout-schema';
import { getBrPackage } from '@/data/br-packages';

export const createBrPix = createServerFn({ method: 'POST' })
  .inputValidator(input => checkoutSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const appKey = process.env['LOVABLE_API_KEY'];
    const connectionKey = process.env['UDC_FREEPAY_BRASIL_API_KEY'];
    if (!appKey || !connectionKey) throw new Error('O pagamento Pix está temporariamente indisponível.');
    const { accessHash, freepayRequest, providerTransactionSchema, extractPixCode } = await import('./freepay.server');
    const hash = await accessHash(data.token);
    // Guest orders use a random capability; no table access is granted to visitors.
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const existing = await supabaseAdmin.from('br_pix_orders').select('id,access_hash,provider_id,pix_code,status,amount,expires_at,package_id').eq('id', data.orderId).maybeSingle();
    if (existing.error) throw new Error('Não foi possível consultar o pedido.');
    if (existing.data) {
      if (existing.data.access_hash !== hash || existing.data.package_id !== data.packageId) throw new Error('Acesso ao pedido não autorizado.');
      if (!existing.data.pix_code) throw new Error('A cobrança anterior ainda não foi concluída. Não gere outro Pix; aguarde e consulte o pedido.');
      return { orderId: existing.data.id, code: existing.data.pix_code, status: existing.data.status, amount: existing.data.amount, expiresAt: existing.data.expires_at };
    }
    const pkg = getBrPackage(data.packageId);
    const expiresAt = new Date(Date.now() + 86400000).toISOString();
    const inserted = await supabaseAdmin.from('br_pix_orders').insert({ id: data.orderId, access_hash: hash, package_id: pkg.id, amount: pkg.amount, player_id: data.playerId, expires_at: expiresAt });
    if (inserted.error) throw new Error('Pedido já solicitado. Aguarde antes de tentar novamente.');
    try {
      const origin = new URL(getRequest().url).origin;
      const result = providerTransactionSchema.parse(await freepayRequest('/v1/payment-transaction/create', { appKey, connectionKey }, {
        amount: pkg.amount, payment_method: 'pix', external_ref: data.orderId,
        postback_url: `${origin}/api/public/freepay/webhook`,
        customer: { name: data.name, email: data.email, phone: data.phone, document: { type: 'cpf', number: data.cpf } },
        items: [{ title: `${pkg.name}: ${pkg.cp} CP + ${pkg.bonus} CP bônus`, unit_price: pkg.amount, quantity: 1, tangible: false }],
        pix: { expires_in_days: 1 }, metadata: { order_id: data.orderId, player_id: data.playerId, locale: 'pt-BR', ...(data.utm ?? {}), tracking: data.utm ?? {} },
        tracking: data.utm ?? {},
      }));
      if (result.amount !== pkg.amount) throw new Error('Valor da cobrança divergente.');
      const code = extractPixCode(result.pix);
      const saved = await supabaseAdmin.from('br_pix_orders').update({ provider_id: result.id, pix_code: code, status: result.status.toUpperCase(), updated_at: new Date().toISOString() }).eq('id', data.orderId).eq('access_hash', hash);
      if (saved.error) throw new Error('A cobrança foi solicitada, mas não pôde ser salva. Não tente gerar outro Pix.');
      if (!code) throw new Error('A Freepay não retornou o código Pix. Aguarde e consulte o pedido antes de tentar novamente.');
      return { orderId: data.orderId, code, status: result.status.toUpperCase(), amount: pkg.amount, expiresAt };
    } catch (error) {
      // Keep reservation on uncertain failures; retrying must never duplicate a charge.
      throw error instanceof Error ? error : new Error('Não foi possível gerar o Pix.');
    }
  });

export const checkBrPix = createServerFn({ method: 'POST' })
  .inputValidator(input => orderAccessSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { accessHash, freepayRequest, providerTransactionSchema, verifiedPaymentStatus } = await import('./freepay.server');
    const hash = await accessHash(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('br_pix_orders').select('id,amount,provider_id,pix_code,status,expires_at').eq('id', data.orderId).eq('access_hash', hash).maybeSingle();
    if (result.error || !result.data) throw new Error('Pedido não encontrado ou acesso não autorizado.');
    const order = result.data;
    const appKey = process.env['LOVABLE_API_KEY'];
    const connectionKey = process.env['UDC_FREEPAY_BRASIL_API_KEY'];
    if (!appKey || !connectionKey || !order.provider_id) throw new Error('Cobrança ainda não disponível. Aguarde antes de tentar novamente.');
    const provider = providerTransactionSchema.parse(await freepayRequest(`/v1/payment-transaction/info/${encodeURIComponent(order.provider_id)}`, { appKey, connectionKey }));
    const status = verifiedPaymentStatus(provider, order);
    const saved = await supabaseAdmin.from('br_pix_orders').update({ status, updated_at: new Date().toISOString() }).eq('id', order.id);
    if (saved.error) throw new Error('Não foi possível atualizar o pagamento.');
    return { orderId: order.id, code: order.pix_code, status, amount: order.amount, expiresAt: order.expires_at };
  });