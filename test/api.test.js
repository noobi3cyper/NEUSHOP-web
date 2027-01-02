const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server/app');

test('catalog, inventory and order review flow', async () => {
  const products = new Map([[101, { name: 'Áo', type: 'TRANG_PHUC', price: 120000, stock: 20 }]]);
  const orders = [];
  let nextId = 102, snapshot;
  const pool = { async connect() { return { query: (...args) => pool.query(...args), release() {} }; },
    async query(sql, args = []) {
    const q = sql.trim().replace(/\s+/g, ' ');
    if (q === 'BEGIN') { snapshot = structuredClone({ products, orders }); return {}; }
    if (q === 'COMMIT') { snapshot = null; return {}; }
    if (q === 'ROLLBACK') {
      products.clear(); for (const [id, data] of snapshot.products) products.set(id, data);
      orders.splice(0, orders.length, ...snapshot.orders); snapshot = null; return {};
    }
    if (q.startsWith('SELECT id, data FROM products'))
      return { rows: [...products].map(([id, data]) => ({ id, data })) };
    if (q.startsWith('SELECT data FROM orders WHERE created_at'))
      return { rows: orders.map(o => ({ data: o.data })) };
    if (q.startsWith('INSERT INTO products')) {
      const id = nextId++; products.set(id, args[0]);
      return { rows: [{ id, data: args[0] }], rowCount: 1 };
    }
    if (q.startsWith('UPDATE products SET data=$1')) {
      const id = Number(args[1]), current = products.get(id);
      if (!current) return { rows: [], rowCount: 0 };
      const data = { ...args[0], stock: current.stock }; products.set(id, data);
      return { rows: [{ id, data }], rowCount: 1 };
    }
    if (q.startsWith('UPDATE products SET data=jsonb_set')) {
      const id = Number(args[1]), current = products.get(id);
      if (!current) return { rows: [], rowCount: 0 };
      const stock = current.stock + (q.includes(')-$1') ? -args[0] : args[0]);
      if (stock < 0 || stock > 1000000) return { rows: [], rowCount: 0 };
      const data = { ...current, stock }; products.set(id, data);
      return { rows: [{ id, data }], rowCount: 1 };
    }
    if (q.startsWith('DELETE FROM products')) {
      return { rowCount: Number(products.delete(Number(args[0]))) };
    }
    if (q.startsWith('INSERT INTO orders')) {
      const row = { id: orders.length + 1, data: args[0], created_at: new Date() };
      orders.push(row); return { rows: [row] };
    }
    if (q.startsWith("UPDATE orders SET data=jsonb_set(data, '{stockReserved}'")) {
      const row = orders.find(o => o.id === Number(args[0])); row.data.stockReserved = false; return { rowCount: 1 };
    }
    if (q.startsWith('UPDATE orders SET')) {
      const [status, rawId] = args;
      const row = orders.find(o => o.id === Number(rawId));
      if (!row || row.data.status !== 'Chờ xác nhận') return { rows: [], rowCount: 0 };
      row.data = { ...row.data, status, statusHistory: [...row.data.statusHistory, { status, at: new Date().toISOString() }] };
      return { rows: [row], rowCount: 1 };
    }
    if (q.startsWith('SELECT id, data, created_at FROM orders WHERE')) {
      const row = orders.find(o => o.id === Number(args[0]));
      return { rows: row ? [row] : [], rowCount: row ? 1 : 0 };
    }
    if (q.startsWith('SELECT id, data, created_at FROM orders')) return { rows: orders };
    throw new Error('Unexpected query: ' + q);
  } };
  const server = createApp(pool).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const request = (path, method = 'GET', body) => fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined
  });
  const checkout = items => request('/api/orders', 'POST', {
    customer: { name: 'An', phone: '0900000000', point: 'NEU' }, items, payment: 'cod'
  });
  try {
    assert.equal((await (await request('/api/products')).json()).length, 1);
    const created = await request('/api/products', 'POST', { name: 'Túi', type: 'PHU_KIEN', price: 50000, stock: 5 });
    assert.equal(created.status, 201);
    const item = await created.json();
    assert.equal((await request('/api/products/' + item.id, 'PUT', { ...item, price: 60000, stock: 99 })).status, 200);
    assert.equal(products.get(item.id).stock, 5);
    const order = await checkout([{ id: item.id, price: 1 }, { id: item.id }]);
    assert.equal(order.status, 201);
    assert.equal((await order.json()).total, 120000);
    assert.deepEqual(await (await request('/api/trending')).json(), [item.id]);
    assert.equal(products.get(item.id).stock, 3);
    assert.equal((await checkout([{ id: item.id, quantity: 4 }])).status, 409);
    assert.equal(products.get(item.id).stock, 3);
    assert.equal((await (await request('/api/orders/1/progress')).json()).status, 'Chờ xác nhận');
    assert.equal((await request('/api/orders/1/status', 'PUT', { status: 'Đã xác nhận' })).status, 200);
    assert.equal((await request('/api/orders/1/status', 'PUT', { status: 'Đã từ chối' })).status, 409);
    assert.equal((await checkout([{ id: item.id }])).status, 201);
    assert.equal(products.get(item.id).stock, 2);
    assert.equal((await request('/api/orders/2/status', 'PUT', { status: 'Đã từ chối' })).status, 200);
    assert.equal(products.get(item.id).stock, 3);
    assert.equal((await request('/api/orders/2/status', 'PUT', { status: 'Đã từ chối' })).status, 409);
    assert.equal((await request('/api/products/' + item.id + '/stock', 'POST', { delta: 7 })).status, 200);
    assert.equal(products.get(item.id).stock, 10);
    assert.equal((await request('/api/products/' + item.id + '/stock', 'POST', { delta: -11 })).status, 409);
    assert.equal((await request('/api/products/' + item.id + '/stock', 'POST', { delta: 0 })).status, 400);
    const offers = await (await request('/api/promotions')).json();
    assert.equal(offers.find(o => o.code === 'STUDIO15').percent, 15);
    const discounted = await request('/api/orders', 'POST', {
      customer: { name: 'An', phone: '0900000000', point: 'NEU' },
      items: [{ id: item.id }], payment: 'cod', promoCode: ' studio15 '
    });
    assert.equal(discounted.status, 201);
    const discountedOrder = await discounted.json();
    assert.equal(discountedOrder.subtotal, 60000);
    assert.equal(discountedOrder.discount, 9000);
    assert.equal(discountedOrder.total, 51000);
    const stockBeforeInvalid = products.get(item.id).stock;
    assert.equal((await request('/api/orders', 'POST', {
      customer: { name: 'An', phone: '0900000000', point: 'NEU' },
      items: [{ id: item.id }], payment: 'cod', promoCode: 'UNKNOWN'
    })).status, 400);
    assert.equal(products.get(item.id).stock, stockBeforeInvalid);
    assert.equal((await request('/api/products/' + item.id, 'DELETE')).status, 204);
    assert.equal((await checkout([])).status, 400);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
