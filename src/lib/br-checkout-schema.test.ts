import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validCPF, checkoutSchema } from './br-checkout-schema';

describe('Checkout safeguards', () => {
  it('validates CPF checksums', () => {
    assert.equal(validCPF('529.982.247-25'), true);
    assert.equal(validCPF('52998224724'), false);
    assert.equal(validCPF('11111111111'), false);
  });
  it('rejects unknown package and incomplete payer', () => {
    assert.equal(checkoutSchema.safeParse({ packageId: 5 }).success, false);
  });
});
