import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

declare global {
  var __formaPgPool: Pool | undefined;
}

export function isPostgresEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getPgPool(): Pool {
  if (!globalThis.__formaPgPool) {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
    attachDatabasePool(pool);
    globalThis.__formaPgPool = pool;
  }
  return globalThis.__formaPgPool;
}
