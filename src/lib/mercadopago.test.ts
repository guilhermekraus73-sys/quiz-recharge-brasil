import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { verifiedMpStatus, mpExpiration, mpNotificationUrl } from './mercadopago.server';

const id = '3b1f0c1e-7a54-4a2e-9a0e-1f2d3c4b5a69';
const order = { id, amount: 2990, provider_id: 'mp:10', expires_at: null };
const paid = { id: 10, status: 'approved', transaction_amount: 29.9, currency_id: 'BRL', payment_method_id: 'pix', external_reference: id };

describe('Mercado Pago Pix confirmation', () => {
  it('marks paid only the exact order, at R$ 29,90 in BRL by Pix', () => {
    assert.equal(verifiedMpStatus(paid, order), 'PAID');
    assert.throws(() => verifiedMpStatus({ ...paid, transaction_amount: 0.1 }, order));
    assert.throws(() => verifiedMpStatus({ ...paid, currency_id: 'ARS' }, order));
    assert.throws(() => verifiedMpStatus({ ...paid, payment_method_id: 'visa' }, order));
    assert.throws(() => verifiedMpStatus({ ...paid, external_reference: 'other' }, order));
  });
  it('does not mark a pending payment as paid', () => {
    assert.equal(verifiedMpStatus({ ...paid, status: 'pending' }, order), 'PENDING');
    assert.equal(verifiedMpStatus({ ...paid, status: 'pending' }, { ...order, expires_at: '2000-01-01T00:00:00Z' }), 'EXPIRED');
  });
  it('withdraws only for a refund of the stored payment and ignores other attempts', () => {
    assert.equal(verifiedMpStatus({ ...paid, status: 'refunded' }, order), 'REFUNDED');
    assert.equal(verifiedMpStatus({ ...paid, id: 11, status: 'refunded' }, order), null);
    assert.equal(verifiedMpStatus({ ...paid, id: 11, status: 'cancelled' }, order), null);
  });
  it('writes the expiry with the Brazil offset and picks a public notification host', () => {
    assert.equal(mpExpiration(new Date('2026-10-05T22:13:57.000Z')), '2026-10-05T19:13:57.000-03:00');
    assert.match(mpNotificationUrl('blackopspoints.online'), /^https:\/\/project--[0-9a-f-]+\.lovable\.app\/api\/public\/mercadopago-webhook$/);
    assert.match(mpNotificationUrl('localhost'), /-dev\.lovable\.app\/api\/public\/mercadopago-webhook$/);
  });
});
