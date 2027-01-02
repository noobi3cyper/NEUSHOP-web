const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server/app');

test('catalog and checkout API flow', async () => {
  const products = new Map([[101, { name: 'Áo', type: 'TRANG_PHUC', price: 120000 }]]);
  const orders = [];
  let nextId = 102;
  const pool = { async query(sql, args = []) {
    if (sql.startsWith('SELECT id, data FROM products'))
      return { rows: [...products].map(([id, data]) => ({ id, data })) };
    if (sql.startsWith('INSERT INTO products')) {
      const id = nextId++; products.set(id, args[0]);
      return { rows: [{ id, data: args[0] }], rowCount: 1 };
    }
    if (sql.startsWith('UPDATE products')) {
      const id = Number(args[1]);
      if (!products.has(id)) return { rows: [], rowCount: 0 };
      products.set(id, args[0]); return { rows: [{ id, data: args[0] }], rowCount: 1 };
    }
    if (sql.startsWith('DELETE FROM products')) {
      const found = products.delete(Number(args[0])); return { rowCount: Number(found) };
    }
    if (sql.startsWith('INSERT INTO orders')) {
      const row = { id: orders.length + 1, data: args[0], created_at: new Date() };
      orders.push(row); return { rows: [row] };
    }
    if (sql.trim().startsWith('UPDATE orders SET')) {
      const [status, rawId] = args;
      const row = orders.find(o => o.id === Number(rawId));
      if (!row || row.data.status !== 'Chờ xác nhận') return { rows: [], rowCount: 0 };
      row.data = { ...row.data, status, statusHistory: [...row.data.statusHistory, { status, at: new Date().toISOString() }] };
      return { rows: [row], rowCount: 1 };
    }
    if (sql.startsWith('SELECT id, data, created_at FROM orders WHERE')) {
      const row = orders.find(o => o.id === Number(args[0]));
      return { rows: row ? [row] : [], rowCount: row ? 1 : 0 };
    }
    if (sql.startsWith('SELECT id, data, created_at FROM orders')) return { rows: orders };
    throw new Error('Unexpected query');
  } };
  const server = createApp(pool).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const request = (path, method = 'GET', body) => fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  try {
    assert.equal((await (await request('/api/products')).json()).length, 1);
    const created = await request('/api/products', 'POST', { name: 'Túi', type: 'PHU_KIEN', price: 50000 });
    assert.equal(created.status, 201);
    const item = await created.json();
    assert.equal((await request('/api/products/' + item.id, 'PUT', { ...item, price: 60000 })).status, 200);
    const order = await request('/api/orders', 'POST', {
      customer: { name: 'An', phone: '0900000000', point: 'NEU' },
      items: [{ id: item.id, price: 1 }, { id: item.id }], payment: 'cod'
    });
    assert.equal(order.status, 201);
    assert.equal((await order.json()).total, 120000);
    assert.equal((await (await request('/api/orders')).json()).length, 1);
    const progress = await (await request('/api/orders/1/progress')).json();
    assert.equal(progress.status, 'Chờ xác nhận');
    assert.equal(progress.customer, undefined);
    assert.equal((await request('/api/orders/1/status', 'PUT', { status: 'Hoàn thành' })).status, 400);
    const confirmed = await request('/api/orders/1/status', 'PUT', { status: 'Đã xác nhận' });
    assert.equal(confirmed.status, 200);
    assert.equal((await confirmed.json()).statusHistory.length, 2);
    assert.equal((await request('/api/orders/1/status', 'PUT', { status: 'Đã từ chối' })).status, 409);
    assert.equal((await (await request('/api/orders/1/progress')).json()).status, 'Đã xác nhận');
    assert.equal((await request('/api/orders/999/progress')).status, 404);
    const second = await request('/api/orders', 'POST', {
      customer: { name: 'Bình', phone: '0900000000', point: 'NEU' },
      items: [{ id: item.id }], payment: 'transfer'
    });
    assert.equal(second.status, 201);
    const rejected = await request('/api/orders/2/status', 'PUT', { status: 'Đã từ chối' });
    assert.equal((await rejected.json()).status, 'Đã từ chối');
    assert.equal((await request('/api/products/' + item.id, 'DELETE')).status, 204);
    assert.equal((await request('/api/orders', 'POST', { customer: {}, items: [] })).status, 400);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
