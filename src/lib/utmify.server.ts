import { getBrPackage } from '@/data/br-packages';

const API_URL = 'https://api.utmify.com.br/api-credentials/orders';
const TRACKING_KEYS = ['src', 'sck', 'utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'utm_term'] as const;

export type UtmifyCustomer = {
  name: string;
  email: string;
  phone: string | null;
  document: string | null;
};

type SaleStatus = 'waiting_payment' | 'paid' | 'refused' | 'refunded' | 'chargedback';
type TrackedOrder = {
  id: string;
  package_id: number;
  amount: number;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
  refunded_at: string | null;
  utm: unknown;
};

export function utmifyStatus(status: string): SaleStatus | null {
  if (status === 'PENDING') return 'waiting_payment';
  if (status === 'PAID') return 'paid';
  if (status === 'REFUSED') return 'refused';
  if (status === 'REFUNDED') return 'refunded';
  if (status === 'CHARGEBACK') return 'chargedback';
  return null;
}

/** UTMify expects UTC without the ISO T/Z decoration. */
export function utmifyDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error('Data do pedido inválida.');
  return date.toISOString().replace('T', ' ').slice(0, 19);
}

function trackingParameters(value: unknown) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  return Object.fromEntries(TRACKING_KEYS.map(key => {
    const item = source[key];
    return [key, typeof item === 'string' && item ? item.slice(0, 500) : null];
  }));
}

export function buildUtmifyPayload({ order, customer, paymentMethod, status, gatewayFeeInCents }: {
  order: TrackedOrder;
  customer: UtmifyCustomer;
  paymentMethod: 'pix' | 'credit_card';
  status: SaleStatus;
  gatewayFeeInCents?: number;
}) {
  const pkg = getBrPackage(order.package_id);
  const fee = gatewayFeeInCents !== undefined && Number.isInteger(gatewayFeeInCents) && gatewayFeeInCents >= 0 && gatewayFeeInCents <= order.amount ? gatewayFeeInCents : 0;
  const approved = status === 'paid' || status === 'refunded' || status === 'chargedback';
  return {
    orderId: order.id,
    platform: 'BlackOpsPoints',
    paymentMethod,
    status,
    createdAt: utmifyDate(order.created_at),
    approvedDate: approved ? utmifyDate(order.paid_at ?? order.updated_at) : null,
    refundedAt: status === 'refunded' || status === 'chargedback' ? utmifyDate(order.refunded_at ?? order.updated_at) : null,
    customer: { ...customer, country: 'BR' },
    products: [{
      id: String(pkg.id),
      name: `${pkg.name} — ${pkg.cp + pkg.bonus} CP`,
      planId: pkg.caktoOfferId || null,
      planName: pkg.name,
      quantity: 1,
      priceInCents: order.amount,
    }],
    trackingParameters: trackingParameters(order.utm),
    commission: {
      totalPriceInCents: order.amount,
      gatewayFeeInCents: fee,
      userCommissionInCents: order.amount - fee,
      currency: 'BRL',
    },
  };
}

/**
 * Claims one order/status pair before sending so webhooks and polling cannot duplicate it.
 * Customer details arrive from the verified provider response and are never stored here.
 */
export async function notifyUtmifySale(args: {
  orderId: string;
  status: string;
  customer: UtmifyCustomer;
  paymentMethod: 'pix' | 'credit_card';
  gatewayFeeInCents?: number;
}) {
  const status = utmifyStatus(args.status);
  if (!status) return;
  const token = process.env['UTMIFY_API_TOKEN'];
  if (!token) throw new Error('UTMify não configurada.');
  if (!args.customer.name || !args.customer.email) throw new Error('Dados do comprador ausentes para a notificação.');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const claim = await supabaseAdmin.from('br_utmify_notifications').upsert(
    { order_id: args.orderId, status },
    { onConflict: 'order_id,status', ignoreDuplicates: true },
  ).select('order_id').maybeSingle();
  if (claim.error) throw new Error('Não foi possível reservar a notificação da UTMify.');
  if (!claim.data) return;
  try {
    const found = await supabaseAdmin.from('br_pix_orders').select('id,package_id,amount,created_at,updated_at,paid_at,refunded_at,utm').eq('id', args.orderId).single();
    if (found.error) throw new Error('Não foi possível ler o pedido para a UTMify.');
    const payload = buildUtmifyPayload({
      order: found.data,
      customer: args.customer,
      paymentMethod: args.paymentMethod,
      status,
      ...(args.gatewayFeeInCents !== undefined ? { gatewayFeeInCents: args.gatewayFeeInCents } : {}),
    });
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-token': token },
      body: JSON.stringify(payload),
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.error(`UTMify sale notification failed [${response.status}] for ${args.orderId}/${status}`);
      throw new Error(`UTMify respondeu ${response.status}.`);
    }
  } catch (error) {
    const released = await supabaseAdmin.from('br_utmify_notifications').delete().eq('order_id', args.orderId).eq('status', status);
    if (released.error) console.error('UTMify notification claim release failed');
    throw error;
  }
}

/** Reporting must never make a confirmed payment look failed to the buyer. */
export async function notifyUtmifySaleSafely(args: Parameters<typeof notifyUtmifySale>[0]) {
  try {
    await notifyUtmifySale(args);
  } catch (error) {
    console.error('UTMify sale notification failed', error instanceof Error ? error.message : 'unknown');
  }
}
