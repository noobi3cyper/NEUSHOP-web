const test = require('node:test');
const assert = require('node:assert/strict');
const { productInput, orderLines } = require('../server/domain');

const product = { id: 101, name: 'Áo', type: 'TRANG_PHUC', price: 120000 };
test('product input accepts valid product and rejects invalid prices', () => {
  assert.equal(productInput(product).name, 'Áo');
  assert.throws(() => productInput({ ...product, price: -1 }));
  assert.throws(() => productInput({ ...product, type: 'OTHER' }));
});
test('order lines combine quantities and use catalog prices', () => {
  assert.deepEqual(orderLines([{ id: 101, price: 1 }, { id: 101 }], [product]),
    [{ id: 101, name: 'Áo', price: 120000, quantity: 2 }]);
});
test('empty cart, missing products and invalid quantities are rejected', () => {
  assert.throws(() => orderLines([], [product]));
  assert.throws(() => orderLines([{ id: 999 }], [product]));
  assert.throws(() => orderLines([{ id: 101, quantity: 0 }], [product]));
});

test('only pending orders can be confirmed or rejected', () => {
  const { canReviewOrder, ORDER_PENDING, ORDER_CONFIRMED, ORDER_REJECTED } = require('../server/domain');
  assert.equal(canReviewOrder(ORDER_PENDING, ORDER_CONFIRMED), true);
  assert.equal(canReviewOrder(ORDER_PENDING, ORDER_REJECTED), true);
  assert.equal(canReviewOrder(ORDER_CONFIRMED, ORDER_REJECTED), false);
  assert.equal(canReviewOrder(ORDER_PENDING, 'Hoàn thành'), false);
});

test('stock and adjustments must be whole numbers within limits', () => {
  const { stockDelta } = require('../server/domain');
  assert.equal(productInput({ ...product, stock: 12 }).stock, 12);
  assert.throws(() => productInput({ ...product, stock: -1 }));
  assert.throws(() => productInput({ ...product, stock: 1.5 }));
  assert.equal(stockDelta(-2), -2);
  assert.throws(() => stockDelta(0));
  assert.throws(() => stockDelta(1000001));
});
