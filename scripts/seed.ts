import 'dotenv/config';
import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';

const db = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function seed() {
  try {
    console.log('Seeding initial data...');
    const timestamp = new Date().toISOString();
    
    // Create admin store
    await db.execute({
      sql: `INSERT OR IGNORE INTO stores (id, name, location, status, created_at, updated_at) VALUES (1, 'Head Office', 'Mumbai', 'ACTIVE', ?, ?)`,
      args: [timestamp, timestamp]
    });
    
    // Create admin user
    const passwordHash = await bcrypt.hash('Admin@123', 10);
    await db.execute({
      sql: `INSERT OR IGNORE INTO users (employee_id, name, password_hash, role, store_id, status, must_change_password, created_at, updated_at) 
            VALUES ('ADMIN001', 'System Administrator', ?, 'ADMIN', 1, 'ACTIVE', 0, ?, ?)`,
      args: [passwordHash, timestamp, timestamp]
    });
    
    console.log('Seed completed successfully.');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
