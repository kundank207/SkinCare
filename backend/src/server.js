import app from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';

async function startServer() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('MySQL connection pool established successfully.');
  } catch (err) {
    console.error('Warning: Could not verify MySQL connection at startup:', err.message);
  }

  app.listen(env.port, () => {
    console.log(`OliveCris API server listening on port ${env.port} (${env.nodeEnv})`);
  });
}

startServer();
