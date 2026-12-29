import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { verifiedWiinpayStatus, wiinpayFeeInCents, wiinpayNoticeId, wiinpayPaymentSchema, wiinpayWebhookUrl } from './wiinpay.server';

const order = { amount: 3990, status: 'PENDING', expires_at: null };

describe('Wiinpay Pix confirmation', () => {
  it('marks paid only when the charged total covers the price', () => {
    const payment = wiinpayPaymentSchema.parse({ data: { payment: { status: 'PAID', total: 39.9, value: 38.4 } } });
    assert.equal(verifiedWiinpayStatus(payment, order), 'PAID');
    assert.equal(verifiedWiinpayStatus({ status: 'paid', total: '39.90' }, order), 'PAID');
    assert.throws(() => verifiedWiinpayStatus({ status: 'PAID', total: 9.9 }, order));
    assert.throws(() => verifiedWiinpayStatus({ status: 'PAID' }, order));
    // The net amount alone never confirms a sale.
    assert.throws(() => verifiedWiinpayStatus({ status: 'PAID', total: 38.4 }, order));
  });
  it('keeps an unpaid or unknown status from confirming the order', () => {
    assert.equal(verifiedWiinpayStatus({ status: 'PENDING', total: 39.9 }, order), 'PENDING');
    assert.equal(verifiedWiinpayStatus({ status: 'SOMETHING_NEW', total: 39.9 }, order), 'PENDING');
    assert.equal(verifiedWiinpayStatus({ status: 'PENDING' }, { ...order, expires_at: '2000-01-01T00:00:00Z' }), 'EXPIRED');
  });
  it('reads the fee as charged total minus net', () => {
    assert.equal(wiinpayFeeInCents({ total: 19.9, value: 19.15 }), 75);
    assert.equal(wiinpayFeeInCents({ total: 19.9 }), undefined);
  });
  it('reads only a payment id from a notice and points the notice at the order', () => {
    assert.equal(wiinpayNoticeId({ data: { payment: { paymentId: 'abc-1', status: 'PAID' } } }), 'abc-1');
    assert.equal(wiinpayNoticeId({ paymentId: 77 }), '77');
    assert.equal(wiinpayNoticeId({ status: 'PAID' }), null);
    assert.equal(wiinpayWebhookUrl('blackopspoints.online', 'o1'), 'https://project--0775c19b-fc98-4b25-a85f-fbf0470081d3.lovable.app/api/public/wiinpay/webhook?order=o1');
  });
});
