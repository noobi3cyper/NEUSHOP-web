const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const { productInput, orderLines, canReviewOrder, stockDelta, ORDER_PENDING, ORDER_REJECTED } = require('./domain');
const { promotions, applyPromotion } = require('./promotions');

function createApp(pool) {
  const app = express();
  app.use(express.json());
  const route = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
  const product = row => ({ ...row.data, id: row.id });
  const problem = (status, message) => Object.assign(new Error(message), { status });
  app.get('/api/promotions', (_req, res) => res.json(promotions));
  app.get('/api/trending', route(async (_req, res) => {
    const result = await pool.query("SELECT data FROM orders WHERE created_at >= now() - interval '30 days'");
    const counts = new Map();
    for (const row of result.rows) {
      if (row.data.status === ORDER_REJECTED) continue;
      for (const item of row.data.items || []) {
        if (Number.isSafeInteger(item.id) && Number.isSafeInteger(item.quantity) && item.quantity > 0)
          counts.set(item.id, (counts.get(item.id) || 0) + item.quantity);
      }
    }
    res.json([...counts].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => id));
  }));
  async function transaction(action) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await action(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { client.release(); }
  }
  app.get('/api/products', route(async (_req, res) => {
    const result = await pool.query('SELECT id, data FROM products ORDER BY id');
    res.json(result.rows.map(product));
  }));
  app.post('/api/products', route(async (req, res) => {
    let data;
    try { data = productInput(req.body); } catch (e) { return res.status(400).json({ error: e.message }); }
    const result = await pool.query('INSERT INTO products(data) VALUES ($1) RETURNING id, data', [data]);
    res.status(201).json(product(result.rows[0]));
  }));
  app.put('/api/products/:id', route(async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ.' });
    let data;
    try { data = productInput(req.body); } catch (e) { return res.status(400).json({ error: e.message }); }
    const result = await pool.query(`UPDATE products SET data=$1::jsonb ||
      jsonb_build_object('stock', COALESCE(data->'stock', '0'::jsonb)) WHERE id=$2 RETURNING id, data`, [data, req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
    res.json(product(result.rows[0]));
  }));
  app.delete('/api/products/:id', route(async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ.' });
    const result = await pool.query('DELETE FROM products WHERE id=$1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
    res.status(204).end();
  }));
  app.post('/api/products/:id/stock', route(async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ.' });
    let delta;
    try { delta = stockDelta(req.body?.delta); } catch (e) { return res.status(400).json({ error: e.message }); }
    const result = await pool.query(`
      UPDATE products SET data=jsonb_set(data, '{stock}', to_jsonb(COALESCE((data->>'stock')::int,0)+$1::int))
      WHERE id=$2 AND COALESCE((data->>'stock')::int,0)+$1::int BETWEEN 0 AND 1000000 RETURNING id, data
    `, [delta, req.params.id]);
    if (!result.rowCount) return res.status(409).json({ error: 'Không tìm thấy sản phẩm hoặc tồn kho vượt giới hạn.' });
    res.json(product(result.rows[0]));
  }));
  app.post('/api/orders', route(async (req, res) => {
    const { customer, items, payment, promoCode } = req.body || {};
    if (!customer || typeof customer.name !== 'string' || !customer.name.trim() ||
        typeof customer.phone !== 'string' || !customer.phone.trim() ||
        typeof customer.point !== 'string' || !customer.point.trim() ||
        !['cod', 'transfer'].includes(payment))
      return res.status(400).json({ error: 'Thông tin đặt hàng chưa đầy đủ.' });
    const order = await transaction(async client => {
      const result = await client.query('SELECT id, data FROM products');
      let lines;
      try { lines = orderLines(items, result.rows.map(product)); }
      catch (e) { throw problem(400, e.message); }
      const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
      let promotion;
      try { promotion = applyPromotion(promoCode, subtotal); }
      catch (e) { throw problem(400, e.message); }
      for (const line of [...lines].sort((a, b) => a.id - b.id)) {
        const reserved = await client.query(`
          UPDATE products SET data=jsonb_set(data, '{stock}', to_jsonb(COALESCE((data->>'stock')::int,0)-$1::int))
          WHERE id=$2 AND COALESCE((data->>'stock')::int,0)>=$1::int RETURNING id
        `, [line.quantity, line.id]);
        if (!reserved.rowCount) throw problem(409, 'Không đủ tồn kho cho ' + line.name + '.');
      }
      const data = { customer: { name: customer.name, phone: customer.phone,
        point: customer.point, note: String(customer.note || '') }, items: lines,
        subtotal, discount: promotion.discount, promoCode: promotion.code,
        total: subtotal - promotion.discount,
        payment, stockReserved: true, status: ORDER_PENDING, statusHistory: [{ status: ORDER_PENDING, at: new Date().toISOString() }] };
      const saved = await client.query('INSERT INTO orders(data) VALUES ($1) RETURNING id, created_at', [data]);
      return { ...data, id: saved.rows[0].id, createdAt: saved.rows[0].created_at };
    });
    res.status(201).json(order);
  }));
  app.get('/api/orders', route(async (_req, res) => {
    const result = await pool.query('SELECT id, data, created_at FROM orders ORDER BY id DESC');
    res.json(result.rows.map(row => ({ ...row.data, id: row.id, createdAt: row.created_at })));
  }));
  app.put('/api/orders/:id/status', route(async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ.' });
    const next = req.body?.status;
    if (!canReviewOrder(ORDER_PENDING, next))
      return res.status(400).json({ error: 'Trạng thái yêu cầu không hợp lệ.' });
    const order = await transaction(async client => {
      const result = await client.query(`
        UPDATE orders SET data = jsonb_set(
          jsonb_set(data, '{status}', to_jsonb($1::text)),
          '{statusHistory}',
          (CASE WHEN jsonb_typeof(data->'statusHistory') = 'array' THEN data->'statusHistory'
            ELSE jsonb_build_array(jsonb_build_object('status', COALESCE(data->>'status', 'Chờ xác nhận'), 'at', created_at)) END)
            || jsonb_build_array(jsonb_build_object('status', $1::text, 'at', now()))
        ) WHERE id=$2 AND COALESCE(data->>'status', 'Chờ xác nhận')='Chờ xác nhận'
        RETURNING id, data, created_at
      `, [next, req.params.id]);
      if (!result.rowCount) throw problem(409, 'Đơn không còn chờ xác nhận hoặc không tồn tại.');
      const row = result.rows[0];
      if (next === ORDER_REJECTED && row.data.stockReserved) {
        for (const line of [...row.data.items].sort((a, b) => a.id - b.id)) {
          await client.query(`
            UPDATE products SET data=jsonb_set(data, '{stock}', to_jsonb(COALESCE((data->>'stock')::int,0)+$1::int))
            WHERE id=$2
          `, [line.quantity, line.id]);
        }
        await client.query("UPDATE orders SET data=jsonb_set(data, '{stockReserved}', 'false'::jsonb) WHERE id=$1", [row.id]);
        row.data.stockReserved = false;
      }
      return { ...row.data, id: row.id, createdAt: row.created_at };
    });
    res.json(order);
  }));
  app.get('/api/orders/:id/progress', route(async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ.' });
    const result = await pool.query('SELECT id, data, created_at FROM orders WHERE id=$1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
    const row = result.rows[0];
    const status = row.data.status || ORDER_PENDING;
    res.json({ id: row.id, status, createdAt: row.created_at,
      statusHistory: row.data.statusHistory || [{ status, at: row.created_at }] });
  }));
  const built = path.join(__dirname, '..', 'web-dist');
  app.use(express.static(fs.existsSync(built) ? built : path.join(__dirname, '..', 'web')));
  app.use((err, _req, res, _next) => {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Không thể xử lý yêu cầu lúc này.' });
  });
  return app;
}
module.exports = { createApp };
