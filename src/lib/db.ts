import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pool?: Pool;
};

function createPool() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Serverless: keep the per-instance connection count low so a cold start
    // never exhausts the database's connection limit.
    max: 2,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 5_000,
    allowExitOnIdle: true,
  });

  // Without this listener an idle client dropped by the database (Neon closes
  // idle connections) emits an uncaught "error" event and kills the whole
  // serverless invocation, which Netlify surfaces as a 502.
  pool.on("error", (error) => {
    console.error("Unexpected database pool error:", error.message);
  });

  return pool;
}

const pool = globalForDb.pool ?? createPool();

globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
