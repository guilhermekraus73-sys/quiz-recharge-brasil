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
  it('rejects unknown packages instead of accepting client prices', () => {
    assert.throws(() => getBrPackage(5));
  });
  it('preserves the ten quiz correct answers', () => {
    assert.deepEqual(brQuestions.map(q => q.correctAnswer), [1, 2, 1, 1, 1, 1, 2, 1, 2, 0]);
    assert.equal(scoreBrAnswers([1, 2, 1, 1, 1, 1, 2, null, null, null]).percentage, 70);
    assert.equal(scoreBrAnswers([]).correct, 0);
  });
});