const { initialize, pool } = require('./db');
const { createApp } = require('./app');

async function main() {
  await initialize();
  const port = Number(process.env.PORT || 3000);
  createApp(pool).listen(port, '127.0.0.1', () => console.log('NEUSHOP: http://localhost:' + port));
}
main().catch(error => { console.error(error); process.exitCode = 1; pool.end(); });
