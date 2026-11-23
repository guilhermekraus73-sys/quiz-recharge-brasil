import { z } from 'zod';
export type FreepayKeys = { appKey: string; connectionKey: string };
export async function freepayRequest(path: string, keys: FreepayKeys, body?: object) {
  const response = await fetch(`https://connector-gateway.lovable.dev/udc_freepay_brasil${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${keys.appKey}`, 'X-Connection-Api-Key': keys.connectionKey, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(25000),
  });
  const raw = await response.text();
  if (!response.ok) {
    // Do not log payer data or credentials from provider errors.
    throw new Error(`Freepay retornou ${response.status}. Não foi possível concluir a solicitação.`);
  }
  const decoded: unknown = JSON.parse(raw);
  const envelope = z.object({ success: z.boolean().optional(), data: z.unknown().optional() }).passthrough().parse(decoded);
  if (envelope.success === false) throw new Error('A Freepay não autorizou a criação da cobrança. Confira os dados e tente novamente.');
  return envelope.data ?? decoded;
}
export const providerTransactionSchema = z.object({
  id: z.string().min(1), amount: z.number(), status: z.string(),
  payment_method: z.string().optional(), pix: z.record(z.unknown()).optional(),
}).passthrough();
export function extractPixCode(pix: Record<string, unknown> | undefined) {
  if (!pix) return null;
  return Object.values(pix).find((value): value is string => typeof value === 'string' && value.startsWith('000201')) ?? null;
}
export async function accessHash(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2, '0')).join('');
}
export function verifiedPaymentStatus(provider: { id: string; amount: number; status: string; payment_method?: string }, order: { provider_id: string | null; amount: number }) {
  if (provider.id !== order.provider_id || provider.amount !== order.amount || (provider.payment_method && provider.payment_method !== 'pix')) throw new Error('Os dados da transação não correspondem ao pedido.');
  const status = provider.status.toUpperCase();
  if (!['PENDING', 'PAID', 'REFUNDED', 'REFUSED', 'FAILED', 'EXPIRED', 'ERROR', 'CHARGEBACK', 'PRECHARGEBACK'].includes(status)) throw new Error('Estado do pagamento não reconhecido.');
  return status;
}