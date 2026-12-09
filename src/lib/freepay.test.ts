import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validCPF, checkoutSchema } from './br-checkout-schema';
import { verifiedPaymentStatus, extractPixCode, freepayDate, freepayFeeInCents } from './freepay.server';

describe('Pix safeguards', () => {
  it('validates CPF checksums', () => {
    assert.equal(validCPF('529.982.247-25'), true);
    assert.equal(validCPF('52998224724'), false);
    assert.equal(validCPF('11111111111'), false);
  });
  it('rejects unknown package and incomplete payer', () => {
    assert.equal(checkoutSchema.safeParse({ packageId: 5 }).success, false);
  });
  it('requires provider-confirmed exact transaction and amount', () => {
    const order = { provider_id: 'fp:transaction-1', amount: 2990 };
    assert.equal(verifiedPaymentStatus({ id: 'transaction-1', amount: 2990, status: 'PAID', payment_method: 'pix' }, order), 'PAID');
    assert.throws(() => verifiedPaymentStatus({ id: 'transaction-1', amount: 1, status: 'PAID' }, order));
    assert.throws(() => verifiedPaymentStatus({ id: 'different', amount: 2990, status: 'PAID' }, order));
    assert.throws(() => verifiedPaymentStatus({ id: 'transaction-1', amount: 2990, status: 'PAID', payment_method: 'credit_card' }, order));
  });
  it('accepts the price Freepay reports in reais on lookup, with Brasília dates and fee', () => {
    const order = { provider_id: 'fp:t', amount: 4990 };
    assert.equal(verifiedPaymentStatus({ id: 't', amount: 49.9, status: 'PAID', payment_method: 'pix' }, order), 'PAID');
    assert.equal(verifiedPaymentStatus({ id: 't', amount: 29.9, status: 'PAID', payment_method: 'pix' }, { provider_id: 'fp:t', amount: 2990 }), 'PAID');
    assert.throws(() => verifiedPaymentStatus({ id: 't', amount: 29.9, status: 'PAID', payment_method: 'pix' }, order));
    assert.equal(freepayDate('2026-12-09T12:09:47.6325292'), '2026-12-09T15:09:47.632Z');
    assert.equal(freepayDate('0001-01-01T00:00:00'), null);
    assert.equal(freepayFeeInCents({ fee_details: { total_fee: 4.48 } }), 448);
  });
  it('expires an unpaid Pix past its validity and reads a nested Pix code', () => {
    const order = { provider_id: 'fp:t', amount: 2990, expires_at: '2000-01-01T00:00:00Z' };
    assert.equal(verifiedPaymentStatus({ id: 't', amount: 2990, status: 'PENDING' }, order), 'EXPIRED');
    assert.equal(verifiedPaymentStatus({ id: 't', amount: 2990, status: 'PAID' }, order), 'PAID');
    assert.equal(extractPixCode({ qrcode: { url: 'https://example.com/qr.png', emv: '000201-nested' } }), '000201-nested');
  });
  it('never treats an image URL as Pix copy-and-paste', () => {
    assert.equal(extractPixCode({ qr_code: '000201-test', qr_code_url: 'https://example.com/qr.png' }), '000201-test');
    assert.equal(extractPixCode({ qr_code_url: 'https://example.com/qr.png' }), null);
  });
});