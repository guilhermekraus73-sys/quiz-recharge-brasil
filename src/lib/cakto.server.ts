import { z } from 'zod';
const API = 'https://api.cakto.com.br/public_api';
let cached: { token: string; until: number } | null = null;
export class CaktoTokenError extends Error {
  constructor() { super('O pagamento Pix está temporariamente indisponível.'); this.name = 'CaktoTokenError'; }
}

// Cakto's token endpoint rejects a grant_type field, so the token is requested here directly.
// A shared cache prevents separate server instances from hitting Cakto's token rate limit.
async function storedCaktoToken() {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.from('br_cakto_auth').select('access_token,expires_at').eq('id', 'default').maybeSingle();
  if (result.error) { console.error('Cakto token cache read failed'); return null; }
  if (!result.data) return null;
  const expiresAt = new Date(result.data.expires_at).getTime();
  if (expiresAt <= Date.now() + 120000) return null;
  cached = { token: result.data.access_token, until: expiresAt - 120000 };
  return result.data.access_token;
}
async function caktoToken() {
  if (cached && cached.until > Date.now()) return cached.token;
  const stored = await storedCaktoToken();
  if (stored) return stored;
  const id = process.env['CAKTO_CLIENT_ID']; const secret = process.env['CAKTO_CLIENT_SECRET'];
  if (!id || !secret) throw new CaktoTokenError();
  const res = await fetch(`${API}/token/`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: id, client_secret: secret }), signal: AbortSignal.timeout(20000) });
  if (!res.ok) {
    console.error(`Cakto token failed [${res.status}]`);
    // Another instance may have refreshed the shared token just before the rate-limit response.
    if (res.status === 429) { const refreshed = await storedCaktoToken(); if (refreshed) return refreshed; }
    throw new CaktoTokenError();
  }
  const data = z.object({ access_token: z.string().min(1), expires_in: z.number().optional() }).parse(await res.json());
  const expiresIn = data.expires_in ?? 3600;
  cached = { token: data.access_token, until: Date.now() + Math.max(60, expiresIn - 120) * 1000 };
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const saved = await supabaseAdmin.from('br_cakto_auth').upsert({ id: 'default', access_token: data.access_token, expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(), updated_at: new Date().toISOString() });
  if (saved.error) console.error('Cakto token cache write failed');
  return data.access_token;
}

export async function caktoRequest(path: string, body?: object, idempotencyKey?: string) {
  const token = await caktoToken();
  const res = await fetch(`${API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(idempotencyKey ? { 'X-Idempotency-Key': idempotencyKey } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(25000),
  });
  const raw = await res.text();
  if (!res.ok) {
    // Log provider reason only; never payer data or credentials.
    console.error(`Cakto request failed [${res.status}] ${path}: ${raw.slice(0, 300)}`);
    if (res.status === 409) throw new Error('Pedido em processamento. Aguarde e consulte o pedido.');
    throw new Error(`A Cakto retornou ${res.status}. Não foi possível concluir a solicitação.`);
  }
  return JSON.parse(raw) as unknown;
}

export const caktoPixSchema = z.object({ id: z.string().min(1), pix: z.object({ qrCode: z.string().min(1), expirationDate: z.string().nullable().optional() }).passthrough() }).passthrough();
export const caktoOrderSchema = z.object({
  id: z.string().min(1), status: z.string(),
  baseAmount: z.string().nullable().optional(), amount: z.string().nullable().optional(), currency: z.string().optional(), paymentMethod: z.string().nullable().optional(),
  paidAt: z.string().nullable().optional(), refundedAt: z.string().nullable().optional(), fees: z.string().nullable().optional(),
  customer: z.object({
    name: z.string().nullable().optional(), email: z.string().nullable().optional(), phone: z.string().nullable().optional(), docNumber: z.string().nullable().optional(),
  }).passthrough().nullable().optional(),
}).passthrough();

export function caktoCustomer(provider: z.infer<typeof caktoOrderSchema>) {
  return {
    name: provider.customer?.name ?? '',
    email: provider.customer?.email ?? '',
    phone: provider.customer?.phone ?? null,
    document: provider.customer?.docNumber ?? null,
  };
}

export function caktoFeeInCents(provider: z.infer<typeof caktoOrderSchema>) {
  if (provider.fees == null) return undefined;
  const fee = Math.round(Number(provider.fees) * 100);
  return Number.isInteger(fee) && fee >= 0 ? fee : undefined;
}

const STATUS: Record<string, string> = {
  waiting_payment: 'PENDING', processing: 'PENDING', authorized: 'PENDING', retrying: 'PENDING', scheduled: 'PENDING',
  paid: 'PAID', partially_paid: 'PENDING',
  refund_requested: 'REFUNDED', in_settlement: 'REFUNDED', refunded: 'REFUNDED', acquirer_error: 'REFUNDED',
  refused: 'REFUSED', declined: 'REFUSED', blocked: 'REFUSED', canceled: 'EXPIRED',
  chargedback: 'CHARGEBACK', prechargeback: 'PRECHARGEBACK', in_protest: 'CHARGEBACK',
};
const cents = (v: string | null | undefined) => (v == null ? NaN : Math.round(Number(v) * 100));

/** Trust only the provider's own record of this exact order and price. */
export function verifiedCaktoStatus(provider: z.infer<typeof caktoOrderSchema>, order: { provider_id: string | null; amount: number; expires_at: string | null }, method: 'pix' | 'credit_card' = 'pix') {
  if (provider.id !== order.provider_id || cents(provider.baseAmount) !== order.amount || (provider.currency && provider.currency !== 'BRL') || (provider.paymentMethod && provider.paymentMethod !== method)) throw new Error('Os dados da transação não correspondem ao pedido.');
  const status = STATUS[provider.status];
  if (!status) throw new Error('Estado do pagamento não reconhecido.');
  if (status === 'PENDING' && order.expires_at && new Date(order.expires_at).getTime() < Date.now()) return 'EXPIRED';
  return status;
}
export const caktoCardSchema = z.object({ id: z.string().min(1), status: z.string(), amount: z.string().nullable().optional(), paymentMethod: z.string().optional() }).passthrough();
export { accessHash } from './br-access.server';
