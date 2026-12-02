'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('inventory.check allows buying the last sellable unit', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check permits qty 0 when one unit is sellable', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('reserved stock reduces sellable units; exact sellable quantity is allowed', function () {
  const products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.equal(inventory.getSellableStock(products[0]), 1);
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
});

test('cancelling a pending order restores stock once and leaves reservations unchanged', function () {
  const product = { id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 10, stock: 5, reserved: 3 };
  const items = [{
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 1
  }];
  const db = {
    products: [product],
    orders: [{
      id: 42,
      status: 'pending',
      paymentMode: 'cash',
      items: items,
      total: 10
    }]
  };

  const snapshot = function () {
    return { stock: product.stock, reserved: product.reserved };
  };

  const beforeOrder = snapshot();
  inventory.reserve(db.products, items);
  const afterReserve = snapshot();
  const result = orders.cancel(db, 42, 'Characterization test');
  const afterCancel = snapshot();

  assert.deepEqual(beforeOrder, { stock: 5, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 4, reserved: 3 });
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(afterCancel, { stock: 5, reserved: 3 });
});


test('inventory permits exactly sellable units and cancellation restores stock once', function () {
  const product = { id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 10, stock: 1, reserved: 0 };
  const productWithMore = { id: 2, sku: 'DAL-1', name: 'Dal', hsn: '0713', price: 10, stock: 4, reserved: 3 };
  const items = [{
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 1
  }];
  const db = {
    products: [product],
    orders: [{ id: 43, status: 'pending', paymentMode: 'cash', items: items, total: 10 }]
  };

  const lastUnitResult = inventory.check([product], [{ id: product.id, qty: 1 }]);
  const oversellResult = inventory.check([productWithMore], [{ id: productWithMore.id, qty: 2 }]);
  const beforeOrder = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const firstCancel = orders.cancel(db, 43, 'Characterization test');
  const afterFirstCancel = { stock: product.stock, reserved: product.reserved };
  const secondCancel = orders.cancel(db, 43, 'Characterization test');
  const afterSecondCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({
    lastUnitResult,
    oversellResult,
    beforeOrder,
    afterReserve,
    firstCancelOk: firstCancel.ok,
    afterFirstCancel,
    secondCancelOk: secondCancel.ok,
    afterSecondCancel
  }, {
    lastUnitResult: { ok: true },
    oversellResult: { ok: false, msg: 'Dal is out of stock (1 sellable available)' },
    beforeOrder: { stock: 1, reserved: 0 },
    afterReserve: { stock: 0, reserved: 0 },
    firstCancelOk: true,
    afterFirstCancel: { stock: 1, reserved: 0 },
    secondCancelOk: false,
    afterSecondCancel: { stock: 1, reserved: 0 }
  });
});

