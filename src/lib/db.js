import "server-only";
import pg from "pg";
import { getDatabaseConfig } from "./database-config.mjs";

const { Pool } = pg;

function createPool() {
  const pool = new Pool({
    ...getDatabaseConfig(),
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  pool.on("error", (error) => {
    console.error("Erro em conexão ociosa do PostgreSQL:", error.code);
  });

  return pool;
}

export const db = globalThis.donanaDbPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalThis.donanaDbPool = db;
}
