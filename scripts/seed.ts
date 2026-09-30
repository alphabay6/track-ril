import 'dotenv/config';
import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';

async function seed() {
  try {
    const databaseUrl = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;
    const employeeId = process.env.ADMIN_EMPLOYEE_ID || '53005577';
    if (!databaseUrl) throw new Error('TURSO_DATABASE_URL is required; refusing to seed a fallback local database.');
    if (!databaseUrl.startsWith('file:') && !authToken) throw new Error('TURSO_AUTH_TOKEN is required for the configured remote database.');
    if (!initialPassword) throw new Error('ADMIN_INITIAL_PASSWORD is required to create the initial admin account.');

    const db = createClient({ url: databaseUrl, authToken });
    console.log('Seeding initial data...');
    const timestamp = new Date().toISOString();

    let storeId: string;
    const storeResult = await db.execute({ sql: 'SELECT id FROM stores WHERE code = ?', args: ['HEAD-OFFICE'] });
    if (storeResult.rows.length > 0) {
      storeId = String(storeResult.rows[0].id);
    } else {
      storeId = crypto.randomUUID();
      await db.execute({
        sql: `INSERT INTO stores (id, code, name, status, created_at, updated_at) VALUES (?, ?, ?, 'ACTIVE', ?, ?)`,
        args: [storeId, 'HEAD-OFFICE', 'Head Office', timestamp, timestamp]
      });
    }

    const adminResult = await db.execute({ sql: 'SELECT id FROM users WHERE employee_id = ?', args: [employeeId] });
    if (adminResult.rows.length === 0) {
      const passwordHash = await bcrypt.hash(initialPassword, 10);
      await db.execute({
        sql: `INSERT INTO users (employee_id, name, password_hash, role, store_id, status, must_change_password, created_at, updated_at)
              VALUES (?, 'System Administrator', ?, 'ADMIN', ?, 'ACTIVE', 1, ?, ?)`,
        args: [employeeId, passwordHash, storeId, timestamp, timestamp]
      });
    }

    console.log(`Seed completed. Admin account ensured for employee ID ${employeeId}.`);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
