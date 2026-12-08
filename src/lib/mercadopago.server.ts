import { z } from 'zod';

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/mercadopago';
const PROJECT_HOST = 'project--0775c19b-fc98-4b25-a85f-fbf0470081d3';
const PUBLIC_HOSTS = ['blackopspoints.online', 'www.blackopspoints.online', 'quiz-recharge-brasil.lovable.app', `${PROJECT_HOST}.lovable.app`];

export class MpError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = 'MpError'; }
}

export async function mpRequest(path: string, init: { method?: string; body?: unknown; idempotencyKey?: string } = {}) {
  const appKey = process.env['LOVABLE_API_KEY']; const connectionKey = process.env['MERCADOPAGO_CONNECTION_KEY'];
  if (!appKey || !connectionKey) throw new MpError(0, 'O pagamento Pix está temporariamente indisponível.');
  const response = await fetch(`${GATEWAY_URL}/${path}`, {
    method: init.method ?? 'GET',
    headers: { Authorization: `Bearer ${appKey}`, 'X-Connection-Api-Key': connectionKey, 'Content-Type': 'application/json', ...(init.idempotencyKey ? { 'X-Idempotency-Key': init.idempotencyKey } : {}) },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(25000),
  });
  const raw = await response.text();
  if (!response.ok) {
    // Log the provider's reason only; the customer sees a generic message.
    console.error(`Mercado Pago ${path.split('?')[0]} failed [${response.status}]: ${raw.slice(0, 400)}`);
    throw new MpError(response.status, 'O pagamento Pix está temporariamente indisponível.');
  }
  return JSON.parse(raw) as unknown;
}

/** Mercado Pago only accepts a public https URL; previews use the stable dev host. */
export function mpNotificationUrl(requestHost: string) {
  const host = PUBLIC_HOSTS.includes(requestHost.toLowerCase()) ? PROJECT_HOST : `${PROJECT_HOST}-dev`;
  return `https://${host}.lovable.app/api/public/mercadopago-webhook`;
}

/** Mercado Pago expects the expiry written with an explicit offset, e.g. 2026-10-05T19:13:57.000-03:00. */
export function mpExpiration(at: Date) {
  return new Date(at.getTime() - 3 * 3600000).toISOString().replace('Z', '-03:00');
}

export const mpPaymentSchema = z.object({
  id: z.number().int().positive(), status: z.string(),
  transaction_amount: z.number().nullable().optional(), currency_id: z.string().nullable().optional(),
  payment_method_id: z.string().nullable().optional(), external_reference: z.string().nullable().optional(),
  date_of_expiration: z.string().nullable().optional(),
  date_approved: z.string().nullable().optional(), date_last_updated: z.string().nullable().optional(),
  payer: z.object({
    email: z.string().nullable().optional(), first_name: z.string().nullable().optional(), last_name: z.string().nullable().optional(),
    phone: z.object({ area_code: z.string().nullable().optional(), number: z.string().nullable().optional() }).passthrough().nullable().optional(),
    identification: z.object({ number: z.string().nullable().optional() }).passthrough().nullable().optional(),
  }).passthrough().nullable().optional(),
  transaction_details: z.object({ net_received_amount: z.number().nullable().optional() }).passthrough().nullable().optional(),
  point_of_interaction: z.object({ transaction_data: z.object({ qr_code: z.string().nullable().optional() }).passthrough().nullable().optional() }).passthrough().nullable().optional(),
}).passthrough();
export type MpPayment = z.infer<typeof mpPaymentSchema>;
export const mpSearchSchema = z.object({ results: z.array(mpPaymentSchema) }).passthrough();
export const mpProviderId = (id: number) => `mp:${id}`;
export const mpPixCode = (payment: MpPayment) => payment.point_of_interaction?.transaction_data?.qr_code ?? null;

type Order = { id: string; amount: number; provider_id: string | null; expires_at: string | null };

/**
 * Status this payment gives the order, or null when it must be ignored.
 * Paid needs the exact order, price in BRL and Pix; other attempts only count when they are the stored payment.
 */
export function verifiedMpStatus(payment: MpPayment, order: Order): string | null {
  if (payment.external_reference !== order.id) throw new Error('Os dados da transação não correspondem ao pedido.');
  const stored = order.provider_id === mpProviderId(payment.id);
  if (payment.status === 'approved') {
    if (payment.currency_id !== 'BRL' || payment.payment_method_id !== 'pix' || Math.round((payment.transaction_amount ?? NaN) * 100) !== order.amount) throw new Error('Os dados da transação não correspondem ao pedido.');
    return 'PAID';
  }
  if (!stored) return null;
  if (payment.status === 'refunded') return 'REFUNDED';
  if (payment.status === 'charged_back') return 'CHARGEBACK';
  if (payment.status === 'rejected') return 'REFUSED';
  if (payment.status === 'cancelled') return 'EXPIRED';
  if (order.expires_at && new Date(order.expires_at).getTime() < Date.now()) return 'EXPIRED';
  return 'PENDING';
}

/** Fetches the payment from Mercado Pago and applies it to its order. Called by the webhook and by polling. */
export async function confirmMpPayment(paymentId: string): Promise<string | null> {
  if (!/^\d{1,20}$/.test(paymentId)) return null;
  let raw: unknown;
  try { raw = await mpRequest(`v1/payments/${paymentId}`); } catch (error) { if (error instanceof MpError && error.status === 404) return null; throw error; }
  const payment = mpPaymentSchema.parse(raw);
  const reference = z.string().uuid().safeParse(payment.external_reference);
  if (!reference.success) return null;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const found = await supabaseAdmin.from('br_pix_orders').select('id,amount,provider_id,expires_at,status').eq('id', reference.data).maybeSingle();
  if (found.error) throw new Error('Não foi possível consultar o pedido.');
  if (!found.data) return null;
  const status = verifiedMpStatus(payment, found.data);
  if (!status) return null;
  if (status !== found.data.status) {
    const now = new Date().toISOString();
    const update = supabaseAdmin.from('br_pix_orders').update({
      status,
      ...(status === 'PAID' ? { provider_id: mpProviderId(payment.id), paid_at: payment.date_approved ?? now } : {}),
      ...(status === 'REFUNDED' || status === 'CHARGEBACK' ? { refunded_at: payment.date_last_updated ?? now } : {}),
      updated_at: now,
    }).eq('id', found.data.id);
    // A paid order is only changed by a refund or chargeback of that same payment.
    const saved = await (status === 'PAID' ? update.neq('status', 'PAID') : update.eq('provider_id', mpProviderId(payment.id)));
    if (saved.error) throw new Error('Não foi possível atualizar o pagamento.');
  }
  const payer = payment.payer;
  const phone = [payer?.phone?.area_code, payer?.phone?.number].filter(Boolean).join('') || null;
  const net = payment.transaction_details?.net_received_amount;
  const netInCents = typeof net === 'number' ? Math.round(net * 100) : null;
  const { notifyUtmifySaleSafely } = await import('./utmify.server');
  if (status !== 'PENDING') await notifyUtmifySaleSafely({
    orderId: found.data.id, status, paymentMethod: 'pix',
    customer: {
      name: [payer?.first_name, payer?.last_name].filter(Boolean).join(' ') || 'Cliente Mercado Pago', email: payer?.email ?? '',
      phone, document: payer?.identification?.number ?? null,
    },
    ...(netInCents !== null && netInCents >= 0 && netInCents <= found.data.amount ? { gatewayFeeInCents: found.data.amount - netInCents } : {}),
  });
  return status;
}
export { accessHash } from './freepay.server';
