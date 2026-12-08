import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildUtmifyPayload, utmifyDate, utmifyStatus } from './utmify.server';

const order = {
  id: '3b1f0c1e-7a54-4a2e-9a0e-1f2d3c4b5a69',
  package_id: 1,
  amount: 2990,
  created_at: '2026-12-08T14:30:20.000Z',
  updated_at: '2026-12-08T14:35:20.000Z',
  paid_at: '2026-12-08T14:35:20.000Z',
  refunded_at: null,
  utm: { utm_source: 'FB', utm_campaign: 'campanha', sck: 'sck-1', xcod: 'not-sent', unexpected: 'not-sent' },
};
const customer = { name: 'Comprador Teste', email: 'teste@example.com', phone: '11999999999', document: '12345678909' };

describe('UTMify sale reporting', () => {
  it('reports a paid R$ 29,90 Pix with its original UTMs and UTC dates', () => {
    const payload = buildUtmifyPayload({ order, customer, paymentMethod: 'pix', status: 'paid', gatewayFeeInCents: 100 });
    assert.equal(payload.orderId, order.id);
    assert.equal(payload.platform, 'BlackOpsPoints');
    assert.equal(payload.status, 'paid');
    assert.equal(payload.paymentMethod, 'pix');
    assert.equal(payload.createdAt, '2026-12-08 14:30:20');
    assert.equal(payload.approvedDate, '2026-12-08 14:35:20');
    assert.equal(payload.refundedAt, null);
    assert.equal(payload.products[0]?.priceInCents, 2990);
    assert.equal(payload.commission.totalPriceInCents, 2990);
    assert.equal(payload.commission.gatewayFeeInCents, 100);
    assert.equal(payload.commission.userCommissionInCents, 2890);
    assert.deepEqual(payload.trackingParameters, {
      src: null, sck: 'sck-1', utm_source: 'FB', utm_campaign: 'campanha', utm_medium: null, utm_content: null, utm_term: null,
    });
    assert.equal('unexpected' in payload.trackingParameters, false);
  });
  it('uses the full order amount as commission when the provider fee is unknown', () => {
    const payload = buildUtmifyPayload({ order, customer, paymentMethod: 'credit_card', status: 'paid' });
    assert.equal(payload.commission.gatewayFeeInCents, 0);
    assert.equal(payload.commission.userCommissionInCents, 2990);
  });
  it('maps only sale statuses that UTMify accepts', () => {
    assert.equal(utmifyStatus('PAID'), 'paid');
    assert.equal(utmifyStatus('REFUSED'), 'refused');
    assert.equal(utmifyStatus('REFUNDED'), 'refunded');
    assert.equal(utmifyStatus('CHARGEBACK'), 'chargedback');
    assert.equal(utmifyStatus('PENDING'), 'waiting_payment');
    const waiting = buildUtmifyPayload({ order: { ...order, paid_at: null }, customer, paymentMethod: 'pix', status: 'waiting_payment' });
    assert.equal(waiting.status, 'waiting_payment');
    assert.equal(waiting.approvedDate, null);
    assert.equal(utmifyStatus('EXPIRED'), null);
  });
  it('formats dates in UTC and rejects invalid dates', () => {
    assert.equal(utmifyDate('2026-12-08T11:50:00-03:00'), '2026-12-08 14:50:00');
    assert.throws(() => utmifyDate('invalid'));
  });
});
