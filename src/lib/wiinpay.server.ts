import { z } from 'zod';
import { publicWebhookUrl } from './br-hosts.server';

const API_URL = 'https://api-v2.wiinpay.com.br';
const UNAVAILABLE = 'O pagamento Pix está temporariamente indisponível.';
const UNCERTAIN = 'Não foi possível confirmar a cobrança. Aguarde e consulte o pedido antes de tentar novamente.';

/** status 0 = not configured, 1–499 = Wiinpay refused (nothing was created), 5xx/599 = outcome unknown. */
export class WiinpayError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = 'WiinpayError'; }
}

function apiKey() {
  const key = process.env['WIINPAY_API_KEY'];
  if (!key) throw new WiinpayError(0, UNAVAILABLE);
  return key;
}

async function wiinpayFetch(label: string, path: string, init: RequestInit): Promise<unknown> {
  let response: Response; let decoded: unknown;
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, signal: AbortSignal.timeout(25000) });
    decoded = await response.json().catch(() => null);
  } catch {
    throw new WiinpayError(599, UNCERTAIN);
  }
  if (!response.ok) {
    // Wiinpay receives the key in the request body and may echo it: log the status only, never the body.
    console.error(`Wiinpay ${label} failed [${response.status}]`);
    throw new WiinpayError(response.status, response.status >= 500 ? UNCERTAIN : UNAVAILABLE);
  }
  return decoded;
}

export const wiinpayProviderId = (id: string) => `wp:${id}`;
export const wiinpayWebhookUrl = (requestHost: string, orderId: string) => publicWebhookUrl(requestHost, `/api/public/wiinpay/webhook?order=${encodeURIComponent(orderId)}`);

const createdSchema = z.object({ data: z.object({ paymentId: z.union([z.string().min(1), z.number()]), qr_code: z.string().startsWith('000201').max(4096) }).passthrough() }).passthrough();

/** Wiinpay takes the price in reais and the key in the body; name and e-mail are the only payer details it asks for. */
export async function createWiinpayPix(input: { orderId: string; cents: number; name: string; email: string; requestHost: string }) {
  const payload = await wiinpayFetch('create', '/payment/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ api_key: apiKey(), value: input.cents / 100, name: input.name, email: input.email, description: 'Acesso Cod', webhook_url: wiinpayWebhookUrl(input.requestHost, input.orderId) }),
  });
  const parsed = createdSchema.safeParse(payload);
  // An accepted request without a readable Pix may still have created a charge.
  if (!parsed.success) { console.error('Wiinpay create answered in an unexpected format'); throw new WiinpayError(599, UNCERTAIN); }
  return { id: String(parsed.data.data.paymentId), code: parsed.data.data.qr_code };
}

const amount = z.union([z.string(), z.number()]).nullable().optional();
const text = z.string().nullable().optional();
const person = z.object({ name: text, email: text, phone: text }).passthrough().nullable().optional();
export const wiinpayPaymentSchema = z.object({ data: z.object({ payment: z.object({
  status: z.string(), total: amount, value: amount, name: text, email: text, customer: person, payer: person,
}).passthrough() }).passthrough() }).passthrough().transform(body => body.data.payment);
export type WiinpayPayment = z.infer<typeof wiinpayPaymentSchema>;

const toCents = (value: string | number | null | undefined) => { const n = Number(value); return value === null || value === undefined || value === '' || !Number.isFinite(n) ? null : Math.round(n * 100); };

const STATUSES = ['PENDING', 'PAID', 'REFUNDED', 'REFUSED', 'FAILED', 'EXPIRED', 'CHARGEBACK'];
/**
 * `total` is what the buyer was charged (reais) and `value` the net after the fee.
 * Paid needs a total that covers the stored price; a status this API does not document keeps the stored one.
 */
export function verifiedWiinpayStatus(payment: { status: string; total?: string | number | null | undefined }, order: { amount: number; status: string; expires_at?: string | null }) {
  const status = payment.status.toUpperCase();
  if (!STATUSES.includes(status)) return order.status;
  if (status === 'PAID') {
    const total = toCents(payment.total);
    if (total === null || total < order.amount) throw new Error('Os dados da transação não correspondem ao pedido.');
  }
  if (status === 'PENDING' && order.expires_at && new Date(order.expires_at).getTime() < Date.now()) return 'EXPIRED';
  return status;
}

export function wiinpayFeeInCents(payment: { total?: string | number | null | undefined; value?: string | number | null | undefined }) {
  const total = toCents(payment.total); const net = toCents(payment.value);
  return total !== null && net !== null && net >= 0 && net <= total ? total - net : undefined;
}

/** Payer details are not stored here; when Wiinpay does not return them the sale is reported with a generic buyer. */
function wiinpayBuyer(payment: WiinpayPayment, orderId: string) {
  const who = payment.customer ?? payment.payer;
  return {
    name: payment.name || who?.name || 'Cliente Wiinpay',
    email: payment.email || who?.email || `pedido-${orderId}@blackopspoints.online`,
    phone: who?.phone ?? null, document: null,
  };
}

/** The notice is unsigned and its shape undocumented: only a payment id is read from it, wherever it sits. */
export function wiinpayNoticeId(body: unknown, depth = 0): string | null {
  if (!body || typeof body !== 'object' || depth > 3) return null;
  const record = body as Record<string, unknown>;
  const id = record['paymentId'];
  if ((typeof id === 'string' || typeof id === 'number') && /^[A-Za-z0-9_-]{1,100}$/.test(String(id))) return String(id);
  for (const value of Object.values(record)) { const found = wiinpayNoticeId(value, depth + 1); if (found) return found; }
  return null;
}

/** Asks Wiinpay about a known charge and applies the answer to its order. Called by the webhook and by polling. */
export async function confirmWiinpayPayment(ref: { orderId?: string | null; paymentId?: string | null }, options: { strict?: boolean } = {}): Promise<string | null> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const query = supabaseAdmin.from('br_pix_orders').select('id,amount,provider_id,expires_at,status');
  let found;
  if (ref.orderId && /^[0-9a-f-]{36}$/i.test(ref.orderId)) found = await query.eq('id', ref.orderId).maybeSingle();
  else if (ref.paymentId && /^[A-Za-z0-9_-]{1,100}$/.test(ref.paymentId)) found = await query.eq('provider_id', wiinpayProviderId(ref.paymentId)).maybeSingle();
  else return null;
  if (found.error) throw new Error('Não foi possível consultar o pedido.');
  const order = found.data;
  if (!order?.provider_id?.startsWith('wp:')) return null;
  let payload: unknown;
  try {
    payload = await wiinpayFetch('lookup', `/payment/list/${encodeURIComponent(order.provider_id.slice(3))}`, { headers: { Authorization: `Bearer ${apiKey()}`, Accept: 'application/json' } });
  } catch (error) {
    // The checkout keeps polling, so a failed lookup there just keeps the stored status; the webhook reports it so Wiinpay retries.
    if (options.strict) throw error;
    return order.status;
  }
  const payment = wiinpayPaymentSchema.parse(payload);
  const status = verifiedWiinpayStatus(payment, order);
  // A paid order is only changed by a refund or chargeback of that same charge.
  if (order.status === 'PAID' && !['PAID', 'REFUNDED', 'CHARGEBACK'].includes(status)) return 'PAID';
  if (status !== order.status) {
    const now = new Date().toISOString();
    const update = supabaseAdmin.from('br_pix_orders').update({
      status, updated_at: now,
      ...(status === 'PAID' ? { paid_at: now } : {}),
      ...(status === 'REFUNDED' || status === 'CHARGEBACK' ? { refunded_at: now } : {}),
    }).eq('id', order.id).eq('provider_id', order.provider_id);
    const saved = await (status === 'PAID' ? update.neq('status', 'PAID') : update);
    if (saved.error) throw new Error('Não foi possível atualizar o pagamento.');
  }
  // Awaiting-payment is reported once, when the Pix is generated, not on every poll.
  if (status !== 'PENDING') {
    const { notifyUtmifySaleSafely } = await import('./utmify.server');
    const gatewayFeeInCents = wiinpayFeeInCents(payment);
    await notifyUtmifySaleSafely({ orderId: order.id, status, paymentMethod: 'pix', customer: wiinpayBuyer(payment, order.id), ...(gatewayFeeInCents !== undefined ? { gatewayFeeInCents } : {}) });
  }
  return status;
}
