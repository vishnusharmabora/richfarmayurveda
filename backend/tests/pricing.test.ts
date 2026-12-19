import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateOrderTotals } from '../src/utils/pricing';

test('percentage coupon and free delivery match the checkout formula', () => {
  const totals = calculateOrderTotals(1000, { type: 'percentage', value: 15 }, 499);
  assert.equal(totals.discount, 150);
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.total, 850);
});

test('flat delivery fee applies below the free-delivery threshold', () => {
  const totals = calculateOrderTotals(400, null, 499);
  assert.equal(totals.discount, 0);
  assert.equal(totals.deliveryFee, 50);
  assert.equal(totals.total, 450);
});

test('a discount that still leaves the order under the threshold keeps the delivery fee', () => {
  const totals = calculateOrderTotals(500, { type: 'flat', value: 50 }, 499);
  assert.equal(totals.discount, 50);
  assert.equal(totals.deliveryFee, 50);
  assert.equal(totals.total, 500);
});
