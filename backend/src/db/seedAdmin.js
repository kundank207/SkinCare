import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { pool, query } from '../config/db.js';

dotenv.config();

async function seedAdmin() {
  const name = process.env.ADMIN_SEED_NAME || 'OliveCris Owner';
  const email = process.env.ADMIN_SEED_EMAIL || 'admin@olivecris.com';
  const password = process.env.ADMIN_SEED_PASSWORD || 'ChangeMe@OliveCris2026!';

  const existing = await query("SELECT id, email FROM users WHERE role = 'admin' LIMIT 1");
  if (existing.length) {
    console.log(`Admin account already exists (${existing[0].email}). Skipping seed.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await query(
    `INSERT INTO users (name, email, password_hash, role, is_active)
     VALUES (?, ?, ?, 'admin', 1)`,
    [name, email, passwordHash]
  );

  console.log(`Single-brand OliveCris Admin created: ${email}`);
  console.log('IMPORTANT: Change the admin password immediately after first login.');
}

seedAdmin()
  .catch((err) => {
    console.error('Admin seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
