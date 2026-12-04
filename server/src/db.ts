import pg from 'pg';
import { config, assertDatabaseUrl } from './config';

// Return int8 (COUNT) as numbers - values stay far below 2^53 in this app.
pg.types.setTypeParser(20, (v) => Number(v));

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (!pool) {
    assertDatabaseUrl();
    const remote = /supabase\.(co|com)/.test(config.databaseUrl);
    pool = new pg.Pool({
      connectionString: config.databaseUrl,
      ssl: remote ? { rejectUnauthorized: false } : undefined,
      // serverless: each function instance keeps very few connections; use Supabase's pooler URL
      max: process.env.VERCEL ? 2 : 10,
      idleTimeoutMillis: process.env.VERCEL ? 5000 : 30000,
    });
  }
  return pool;
}

export async function query<T = any>(text: string, params: any[] = []): Promise<T[]> {
  const res = await getPool().query(text, params);
  return res.rows as T[];
}

export async function one<T = any>(text: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function tx<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

export async function closePool() {
  if (pool) await pool.end();
  pool = null;
}
