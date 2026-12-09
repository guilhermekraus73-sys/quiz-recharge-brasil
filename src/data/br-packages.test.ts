import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getBrPackage } from './br-packages';
import { scoreBrAnswers, brQuestions } from './br-questions';

describe('Brazilian recharge catalog', () => {
  it('Operador costs 29.90 and preserves CP and bonus', () => {
    const { amount, cp, bonus } = getBrPackage(1); assert.deepEqual({ amount, cp, bonus }, { amount: 2990, cp: 1800, bonus: 1800 });
  });
  it('Elite costs 49.90 and preserves CP and bonus', () => {
    const { amount, cp, bonus } = getBrPackage(2); assert.deepEqual({ amount, cp, bonus }, { amount: 4990, cp: 3750, bonus: 3750 });
  });
  it('Comandante costs 69.90 and preserves CP and bonus', () => {
    const { amount, cp, bonus } = getBrPackage(3); assert.deepEqual({ amount, cp, bonus }, { amount: 6990, cp: 7500, bonus: 7500 });
  });
  it('Black Ops costs 89.90 and preserves CP and bonus', () => {
    const { amount, cp, bonus } = getBrPackage(4); assert.deepEqual({ amount, cp, bonus }, { amount: 8990, cp: 11250, bonus: 11250 });
  });
  it('Lendário costs 109.90 for 30,000 CP in total', () => {
    const { amount, cp, bonus } = getBrPackage(5); assert.deepEqual({ amount, total: cp + bonus }, { amount: 10990, total: 30000 });
  });
  it('Supremo costs 129.90 for 40,000 CP in total', () => {
    const { amount, cp, bonus } = getBrPackage(6); assert.deepEqual({ amount, total: cp + bonus }, { amount: 12990, total: 40000 });
  });
  it('every package can be paid through Cakto or an external link', () => {
    for (const id of [1, 2, 3, 4, 5, 6]) { const p = getBrPackage(id); assert.ok(p.caktoOfferId || p.checkoutUrl); }
  });
  it('links R$ 29,90 recharge directly to its Kirvano checkout', () => {
    assert.equal(getBrPackage(1).checkoutUrl, 'https://pay.kirvano.com/c8376607-d863-455b-8434-f71910069b5d');
  });
  it('links R$ 49,90 recharge directly to its Kirvano checkout', () => {
    assert.equal(getBrPackage(2).checkoutUrl, 'https://pay.kirvano.com/89ce1816-4eca-49dc-86b1-1ba1af7d9a6c');
  });
  it('links R$ 69,90 recharge directly to its Kirvano checkout', () => {
    assert.equal(getBrPackage(3).checkoutUrl, 'https://pay.kirvano.com/1805828b-b164-41ea-b898-352dd88be3c7');
  });
  it('links R$ 89,90 recharge directly to its Kirvano checkout', () => {
    assert.equal(getBrPackage(4).checkoutUrl, 'https://pay.kirvano.com/47a4084d-7209-44e3-b239-01fb86d1c04b');
  });
  it('links R$ 109,90 recharge directly to its Kirvano checkout', () => {
    assert.equal(getBrPackage(5).checkoutUrl, 'https://pay.kirvano.com/ac815c4c-d786-44c0-8d5e-2dc584d39b06');
  });
  it('links R$ 129,90 recharge directly to its Kirvano checkout', () => {
    assert.equal(getBrPackage(6).checkoutUrl, 'https://pay.kirvano.com/8423c462-aa7c-406d-8ead-714a1b41200b');
  });
  it('rejects unknown packages instead of accepting client prices', () => {
    assert.throws(() => getBrPackage(7));
  });
  it('preserves the ten quiz correct answers', () => {
    assert.deepEqual(brQuestions.map(q => q.correctAnswer), [1, 2, 1, 1, 1, 1, 2, 1, 2, 0]);
    assert.equal(scoreBrAnswers([1, 2, 1, 1, 1, 1, 2, null, null, null]).percentage, 70);
    assert.equal(scoreBrAnswers([]).correct, 0);
  });
});