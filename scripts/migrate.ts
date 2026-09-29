import 'dotenv/config';
import { createClient } from '@libsql/client';
import fs from 'fs/promises';
import path from 'path';

const db = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function migrate() {
  try {
    console.log('Running migrations...');
    const schemaPath = path.join(process.cwd(), 'migrations', '001_initial_schema.sql');
    const schema = await fs.readFile(schemaPath, 'utf-8');
    
    const statements = schema.split(';').filter(stmt => stmt.trim() !== '');
    
    for (const statement of statements) {
      if (statement.trim()) {
        await db.execute(statement);
      }
    }
    
    console.log('Migrations completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
