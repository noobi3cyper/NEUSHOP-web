const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const { productInput, orderLines, canReviewOrder, ORDER_PENDING } = require('./domain');

function createApp(pool) {
  const app = express();
  app.use(express.json());
  const route = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
  const product = row => ({ ...row.data, id: row.id });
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
    const result = await pool.query('UPDATE products SET data=$1 WHERE id=$2 RETURNING id, data', [data, req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
    res.json(product(result.rows[0]));
  }));
  app.delete('/api/products/:id', route(async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ.' });
    const result = await pool.query('DELETE FROM products WHERE id=$1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
    res.status(204).end();
  }));
  app.post('/api/orders', route(async (req, res) => {
    const { customer, items, payment } = req.body || {};
    if (!customer || typeof customer.name !== 'string' || !customer.name.trim() ||
        typeof customer.phone !== 'string' || !customer.phone.trim() ||
        typeof customer.point !== 'string' || !customer.point.trim() ||
        !['cod', 'transfer'].includes(payment))
      return res.status(400).json({ error: 'Thông tin đặt hàng chưa đầy đủ.' });
    const result = await pool.query('SELECT id, data FROM products');
    let lines;
    try { lines = orderLines(items, result.rows.map(product)); }
    catch (e) { return res.status(400).json({ error: e.message }); }
    const data = { customer: { name: customer.name, phone: customer.phone,
      point: customer.point, note: String(customer.note || '') }, items: lines,
      total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
      payment, status: ORDER_PENDING, statusHistory: [{ status: ORDER_PENDING, at: new Date().toISOString() }] };
    const saved = await pool.query('INSERT INTO orders(data) VALUES ($1) RETURNING id, created_at', [data]);
    res.status(201).json({ ...data, id: saved.rows[0].id, createdAt: saved.rows[0].created_at });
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
    const result = await pool.query(`
      UPDATE orders SET data = jsonb_set(
        jsonb_set(data, '{status}', to_jsonb($1::text)),
        '{statusHistory}',
        (CASE WHEN jsonb_typeof(data->'statusHistory') = 'array' THEN data->'statusHistory'
          ELSE jsonb_build_array(jsonb_build_object('status', COALESCE(data->>'status', 'Chờ xác nhận'), 'at', created_at)) END)
          || jsonb_build_array(jsonb_build_object('status', $1::text, 'at', now()))
      ) WHERE id=$2 AND COALESCE(data->>'status', 'Chờ xác nhận')='Chờ xác nhận'
      RETURNING id, data, created_at
    `, [next, req.params.id]);
    if (!result.rowCount) return res.status(409).json({ error: 'Đơn không còn chờ xác nhận hoặc không tồn tại.' });
    const row = result.rows[0];
    res.json({ ...row.data, id: row.id, createdAt: row.created_at });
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
    console.error(err);
    res.status(500).json({ error: 'Không thể xử lý yêu cầu lúc này.' });
  });
  return app;
}
module.exports = { createApp };
