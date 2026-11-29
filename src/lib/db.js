import "server-only";
import pg from "pg";

const { Pool } = pg;

function createPool() {
  const requiredVariables = [
    "PGHOST",
    "PGPORT",
    "PGDATABASE",
    "PGUSER",
    "PGPASSWORD",
  ];

  for (const variable of requiredVariables) {
    if (!process.env[variable]) {
      throw new Error(`Variável de ambiente ausente: ${variable}`);
    }
  }

  const pool = new Pool({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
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
