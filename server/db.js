const { Pool } = require('pg');
const seed = require('./seed');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function initialize() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY, data JSONB NOT NULL
      );
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY, data JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS app_metadata (key TEXT PRIMARY KEY);
    `);
    const marker = await client.query("INSERT INTO app_metadata(key) VALUES ('seed-v1') ON CONFLICT DO NOTHING RETURNING key");
    if (marker.rowCount) {
      for (const product of seed) {
        const { id, ...data } = product;
        await client.query('INSERT INTO products(id, data) VALUES ($1, $2)', [id, { ...data, stock: 20 }]);
      }
      await client.query("SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products))");
    }
    // Existing products have no known stock. Set them to zero until counted.
    await client.query("UPDATE products SET data=jsonb_set(data, '{stock}', '0'::jsonb) WHERE NOT (data ? 'stock')");
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}
module.exports = { pool, initialize };
