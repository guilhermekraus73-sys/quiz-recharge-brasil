import { z } from 'zod';
import { publicWebhookUrl } from './br-hosts.server';

const API_URL = 'https://api.freepaybrasil.com';
const UNAVAILABLE = 'O pagamento Pix está temporariamente indisponível.';
const UNCERTAIN = 'Não foi possível confirmar a cobrança. Aguarde e consulte o pedido antes de tentar novamente.';

/** status 0 = not configured, 1–499 = Freepay refused (nothing was created), 5xx/599 = outcome unknown. */
export class FreepayError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = 'FreepayError'; }
}

// This account authenticates with the key pair in the reverse of the documented order; the other order is the fallback.
let secretFirst = true;
const basic = (first: string, second: string) => `Basic ${btoa(`${first}:${second}`)}`;

export async function freepayRequest(path: string, body?: object) {
  const publicKey = process.env['FREEPAY_PUBLIC_KEY']; const secretKey = process.env['FREEPAY_SECRET_KEY'];
  if (!publicKey || !secretKey) throw new FreepayError(0, UNAVAILABLE);
  const send = (flag: boolean) => fetch(`${API_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: flag ? basic(secretKey, publicKey) : basic(publicKey, secretKey), 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(25000),
  });
  let response: Response; let raw: string;
  try {
    response = await send(secretFirst);
    // A 401 creates nothing, so the other key order can be tried safely.
    if (response.status === 401) { const retry = await send(!secretFirst); if (retry.status !== 401) secretFirst = !secretFirst; response = retry; }
    raw = await response.text();
  } catch {
    throw new FreepayError(599, UNCERTAIN);
  }
  let decoded: unknown = null;
  try { decoded = JSON.parse(raw); } catch { /* handled below */ }
  const envelope = z.object({ success: z.boolean().optional(), data: z.unknown().optional(), error_messages: z.array(z.object({ message: z.string().nullable().optional() }).passthrough()).nullable().optional() }).passthrough().safeParse(decoded);
  const refused = envelope.success && envelope.data.success === false;
  if (!response.ok || refused) {
    // Log Freepay's own reason only; never the request, which carries payer data.
    const reason = envelope.success ? (envelope.data.error_messages ?? []).map(item => item.message).filter(Boolean).join('; ').slice(0, 300) : '';
    console.error(`Freepay ${path.split('/').slice(0, 4).join('/')} failed [${response.status}]: ${reason || 'sem detalhe'}`);
    const status = response.ok ? 400 : response.status;
    throw new FreepayError(status, status >= 500 ? UNCERTAIN : UNAVAILABLE);
  }
  if (!envelope.success) throw new FreepayError(599, UNCERTAIN);
  return envelope.data.data ?? decoded;
}

const buyerSchema = z.object({ name: z.string().nullable().optional(), email: z.string().nullable().optional(), phone: z.string().nullable().optional() }).passthrough();
export const providerTransactionSchema = z.object({
  id: z.string().min(1), amount: z.number(), status: z.string(),
  payment_method: z.string().nullable().optional(), pix: z.record(z.unknown()).nullable().optional(),
  paid_at: z.string().nullable().optional(), customer: buyerSchema.nullable().optional(), metadata: z.unknown().optional(),
  fee_details: z.object({ total_fee: z.number().nullable().optional() }).passthrough().nullable().optional(),
}).passthrough();
export type FreepayTransaction = z.infer<typeof providerTransactionSchema>;

export const freepayProviderId = (id: string) => `fp:${id}`;
export const freepayPostbackUrl = (requestHost: string) => publicWebhookUrl(requestHost, '/api/public/freepay/webhook');

/** The copy-and-paste code is the only string that starts with the Pix payload header; image URLs never match. */
export function extractPixCode(pix: unknown, depth = 0): string | null {
  if (typeof pix === 'string') return pix.startsWith('000201') ? pix : null;
  if (!pix || typeof pix !== 'object' || depth > 3) return null;
  for (const value of Object.values(pix)) { const code = extractPixCode(value, depth + 1); if (code) return code; }
  return null;
}
export async function accessHash(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2, '0')).join('');
}

/** Freepay creates in cents but its lookup answers in reais (29.9), so the stored price may match either way. */
export const freepayAmountMatches = (amount: number, cents: number) => amount === cents || Math.round(amount * 100) === cents;
/** Freepay dates carry no zone and are Brasília time; its "never paid" date is year 1. */
export function freepayDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(/(Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}-03:00`);
  return Number.isFinite(date.getTime()) && date.getUTCFullYear() > 2000 ? date.toISOString() : null;
}
/** The lookup reports the fee in reais. */
export function freepayFeeInCents(provider: { fee_details?: { total_fee?: number | null | undefined } | null | undefined }) {
  const fee = provider.fee_details?.total_fee;
  return typeof fee === 'number' && fee >= 0 ? Math.round(fee * 100) : undefined;
}

const STATUSES = ['PENDING', 'PAID', 'REFUNDED', 'REFUSED', 'FAILED', 'EXPIRED', 'ERROR', 'CHARGEBACK', 'PRECHARGEBACK'];
/** Paid needs the exact stored transaction, the exact price and Pix. */
export function verifiedPaymentStatus(provider: { id: string; amount: number; status: string; payment_method?: string | null | undefined }, order: { provider_id: string | null; amount: number; expires_at?: string | null }) {
  if (freepayProviderId(provider.id) !== order.provider_id || !freepayAmountMatches(provider.amount, order.amount) || (provider.payment_method && provider.payment_method.toLowerCase() !== 'pix')) throw new Error('Os dados da transação não correspondem ao pedido.');
  const status = provider.status.toUpperCase();
  if (!STATUSES.includes(status)) throw new Error('Estado do pagamento não reconhecido.');
  if (status === 'PENDING' && order.expires_at && new Date(order.expires_at).getTime() < Date.now()) return 'EXPIRED';
  return status;
}

/** Buyer details are read back from Freepay (customer or the metadata sent at creation); none are stored here. */
function freepayBuyer(provider: FreepayTransaction) {
  let meta: unknown = provider.metadata;
  if (typeof meta === 'string') { try { meta = JSON.parse(meta); } catch { meta = null; } }
  const fromMeta = z.object({ buyer_name: z.string().optional(), buyer_email: z.string().optional() }).passthrough().safeParse(meta);
  return {
    name: provider.customer?.name || (fromMeta.success ? fromMeta.data.buyer_name : undefined) || 'Cliente Freepay',
    email: provider.customer?.email || (fromMeta.success ? fromMeta.data.buyer_email : undefined) || '',
    phone: provider.customer?.phone ?? null, document: null,
  };
}

/**
 * Fetches a known transaction from Freepay and applies it to its order. Called by the webhook and by polling.
 * Freepay limits lookups per transaction (429): the webhook waits and retries, polling keeps the stored status.
 */
export async function confirmFreepayPayment(transactionId: string, options: { waitForLimit?: boolean } = {}): Promise<string | null> {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(transactionId)) return null;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const found = await supabaseAdmin.from('br_pix_orders').select('id,amount,provider_id,expires_at,status').eq('provider_id', freepayProviderId(transactionId)).maybeSingle();
  if (found.error) throw new Error('Não foi possível consultar o pedido.');
  if (!found.data) return null;
  const order = found.data;
  let payload: unknown;
  for (let attempt = 0; ; attempt++) {
    try { payload = await freepayRequest(`/v1/payment-transaction/info/${encodeURIComponent(transactionId)}`); break; } catch (error) {
      if (!(error instanceof FreepayError) || error.status !== 429) throw error;
      if (!options.waitForLimit) return order.status;
      if (attempt >= 3) throw error;
      await new Promise(resolve => setTimeout(resolve, 4000));
    }
  }
  const provider = providerTransactionSchema.parse(payload);
  const status = verifiedPaymentStatus(provider, order);
  // A paid order is only changed by a refund or chargeback of that same transaction.
  if (order.status === 'PAID' && !['PAID', 'REFUNDED', 'CHARGEBACK', 'PRECHARGEBACK'].includes(status)) return 'PAID';
  if (status !== order.status) {
    const now = new Date().toISOString();
    const paidAt = freepayDate(provider.paid_at) ?? now;
    const update = supabaseAdmin.from('br_pix_orders').update({
      status, updated_at: now,
      ...(status === 'PAID' ? { paid_at: paidAt } : {}),
      ...(status === 'REFUNDED' || status === 'CHARGEBACK' ? { refunded_at: now } : {}),
    }).eq('id', order.id).eq('provider_id', freepayProviderId(transactionId));
    const saved = await (status === 'PAID' ? update.neq('status', 'PAID') : update);
    if (saved.error) throw new Error('Não foi possível atualizar o pagamento.');
  }
  // Awaiting-payment is reported once, when the Pix is generated, not on every poll.
  if (status !== 'PENDING') {
    const { notifyUtmifySaleSafely } = await import('./utmify.server');
    const gatewayFeeInCents = freepayFeeInCents(provider);
    await notifyUtmifySaleSafely({ orderId: order.id, status, paymentMethod: 'pix', customer: freepayBuyer(provider), ...(gatewayFeeInCents !== undefined ? { gatewayFeeInCents } : {}) });
  }
  return status;
}
