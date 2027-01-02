const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const { productInput, orderLines } = require('./domain');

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
      payment, status: 'Chờ xác nhận' };
    const saved = await pool.query('INSERT INTO orders(data) VALUES ($1) RETURNING id, created_at', [data]);
    res.status(201).json({ ...data, id: saved.rows[0].id, createdAt: saved.rows[0].created_at });
  }));
  app.get('/api/orders', route(async (_req, res) => {
    const result = await pool.query('SELECT id, data, created_at FROM orders ORDER BY id DESC');
    res.json(result.rows.map(row => ({ ...row.data, id: row.id, createdAt: row.created_at })));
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
