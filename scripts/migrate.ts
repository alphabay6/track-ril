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

    await db.execute(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    )`);

    for (const version of ['001_initial_schema.sql', '002_store_clusters.sql']) {
      const applied = await db.execute({
        sql: 'SELECT version FROM schema_migrations WHERE version = ?',
        args: [version],
      });
      if (applied.rows.length > 0) continue;

      const schemaPath = path.join(process.cwd(), 'migrations', version);
      const schema = await fs.readFile(schemaPath, 'utf-8');
      const statements = schema.split(';').filter((statement) => statement.trim());

      for (const statement of statements) {
        await db.execute(statement);
      }

      await db.execute({
        sql: 'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        args: [version, new Date().toISOString()],
      });
      console.log(`Applied ${version}`);
    }

    console.log('Migrations completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
