import 'dotenv/config';
import { createClient } from '@libsql/client';
import fs from 'fs/promises';
import path from 'path';

async function migrate() {
  try {
    const databaseUrl = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;
    if (!databaseUrl) throw new Error('TURSO_DATABASE_URL is required; refusing to migrate a fallback local database.');
    if (!databaseUrl.startsWith('file:') && !authToken) throw new Error('TURSO_AUTH_TOKEN is required for the configured remote database.');

    const db = createClient({ url: databaseUrl, authToken });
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
