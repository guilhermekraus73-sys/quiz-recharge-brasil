import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { metodoPlans } from './metodo-plans';

describe('Método COD plans', () => {
  it('offers three plans at R$ 29,90, R$ 49,90 and R$ 69,90', () => {
    assert.deepEqual(metodoPlans.map((p) => p.amount), [2990, 4990, 6990]);
  });
  it('sends each plan to its own Cakto offer', () => {
    assert.deepEqual(metodoPlans.map((p) => p.checkoutUrl), [
      'https://pay.cakto.com.br/yaba262',
      'https://pay.cakto.com.br/368ca6z',
      'https://pay.cakto.com.br/fvc3y3g',
    ]);
  });
});
