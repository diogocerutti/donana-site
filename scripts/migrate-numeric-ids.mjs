import nextEnv from "@next/env";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

nextEnv.loadEnvConfig(process.cwd(), true);
if (process.env.DATABASE_URL || process.env.NODE_ENV === "production" || process.env.PGDATABASE !== "donana_dev" ||
  !["localhost", "127.0.0.1", "::1"].includes(process.env.PGHOST)) {
  throw new Error("Migração exclusiva do PostgreSQL local donana_dev.");
}

const { db } = await import("../src/lib/db.js");
const tables = ["user", "account", "session", "verification", "rateLimit"];
const sql = await readFile(new URL("../migrations/003_numeric_ids.sql", import.meta.url), "utf8");
let client;
try {
  client = await db.connect();
  await client.query("BEGIN");
  await client.query("SET LOCAL lock_timeout = '5s'");
  await client.query('LOCK TABLE "user", "account", "session", "verification", "rateLimit" IN ACCESS EXCLUSIVE MODE');
  const { rows: columns } = await client.query(`
    SELECT table_name, data_type, is_identity FROM information_schema.columns
    WHERE table_schema = 'public' AND column_name = 'id' AND table_name = ANY($1)
  `, [tables]);
  assert.equal(columns.length, tables.length, "As cinco tabelas devem existir.");
  if (columns.every(column => column.data_type === "integer" && column.is_identity === "YES")) {
    console.log("IDs numéricos já configurados. Nenhuma alteração necessária.");
  } else {
    assert.ok(columns.every(column => column.data_type === "text" && column.is_identity === "NO"),
      "Esquema inesperado. Revise antes de migrar.");
    const { rows: before } = await client.query('SELECT key, count, "lastRequest" FROM "rateLimit" ORDER BY key');
    await client.query(sql);
    const { rows: after } = await client.query('SELECT key, count, "lastRequest" FROM "rateLimit" ORDER BY key');
    assert.deepEqual(after, before, "Os limites de tentativas devem ser preservados.");
    console.log("Cinco IDs convertidos para IDENTITY; relacionamentos e limites preservados.");
  }
  await client.query("COMMIT");
} catch (error) {
  if (client) await client.query("ROLLBACK");
  console.error("Falha na migração:", error.message);
  process.exitCode = 1;
} finally {
  client?.release();
  await db.end();
}
