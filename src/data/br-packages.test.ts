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
  it('links each package to its Kirvano checkout', () => {
    assert.deepEqual([1, 2, 3, 4].map(id => getBrPackage(id).checkoutUrl), [
      'https://pay.kirvano.com/61293457-1ab1-4fe9-98e8-9cf2b63df2ed',
      'https://pay.kirvano.com/0005493c-9049-4ef6-83ec-35854b0f229f',
      'https://pay.kirvano.com/dcdb12ca-f02e-4435-a3c4-10b25169edf4',
      'https://pay.kirvano.com/9f4320b0-a0fb-4ee6-8a17-388278cc6354',
    ]);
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