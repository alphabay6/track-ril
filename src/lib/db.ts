import { createClient } from '@libsql/client';

type DatabaseClient = ReturnType<typeof createClient>;

let client: DatabaseClient | undefined;

function getClient(): DatabaseClient {
  if (client) return client;

  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    throw new Error('TURSO_DATABASE_URL is not configured.');
  }
  if (!/^(libsql|https|file):/.test(url)) {
    throw new Error('TURSO_DATABASE_URL must use the libsql://, https://, or file: scheme.');
  }

  client = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  return client;
}

const db = new Proxy({} as DatabaseClient, {
  get(_target, property) {
    const database = getClient();
    const value = Reflect.get(database, property, database);
    return typeof value === 'function' ? value.bind(database) : value;
  },
});

export { db };
export default db;
