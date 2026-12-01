import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { verifiedCaktoStatus } from './cakto.server';

describe('Cakto Pix confirmation', () => {
  const order = { provider_id: 'o-1', amount: 2990, expires_at: null };
  it('accepts only the exact order at R$ 29,90', () => {
    assert.equal(verifiedCaktoStatus({ id: 'o-1', status: 'paid', baseAmount: '29.90', currency: 'BRL', paymentMethod: 'pix' }, order), 'PAID');
    assert.throws(() => verifiedCaktoStatus({ id: 'o-1', status: 'paid', baseAmount: '0.10' }, order));
    assert.throws(() => verifiedCaktoStatus({ id: 'other', status: 'paid', baseAmount: '29.90' }, order));
    assert.throws(() => verifiedCaktoStatus({ id: 'o-1', status: 'paid', baseAmount: '29.90', paymentMethod: 'credit_card' }, order));
  });
  it('marks an unpaid Pix past its deadline as expired', () => {
    assert.equal(verifiedCaktoStatus({ id: 'o-1', status: 'waiting_payment', baseAmount: '29.90' }, { ...order, expires_at: '2000-01-01T00:00:00Z' }), 'EXPIRED');
  });
});
describe('Cakto card confirmation', () => {
  it('accepts a paid card order only as a card payment', () => {
    const order = { provider_id: 'c-1', amount: 4990, expires_at: null };
    assert.equal(verifiedCaktoStatus({ id: 'c-1', status: 'paid', baseAmount: '49.90', paymentMethod: 'credit_card' }, order, 'credit_card'), 'PAID');
    assert.equal(verifiedCaktoStatus({ id: 'c-1', status: 'declined', baseAmount: '49.90', paymentMethod: 'credit_card' }, order, 'credit_card'), 'REFUSED');
    assert.throws(() => verifiedCaktoStatus({ id: 'c-1', status: 'paid', baseAmount: '49.90', paymentMethod: 'pix' }, order, 'credit_card'));
  });
});
