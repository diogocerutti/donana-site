import nextEnv from "@next/env";
import { getMigrations } from "better-auth/db/migration";
import { mkdir, readFile, writeFile } from "node:fs/promises";

// Execute via npm: the react-server condition preserves server-only imports.
nextEnv.loadEnvConfig(process.cwd(), true);

const mode = process.argv[2];
if (!["check", "generate", "apply"].includes(mode)) {
  throw new Error("Use npm run db:check, db:generate ou db:migrate.");
}

// This initial migration is deliberately limited to the local development DB.
if (
  process.env.DATABASE_URL ||
  process.env.NODE_ENV === "production" ||
  !["localhost", "127.0.0.1", "::1"].includes(process.env.PGHOST) ||
  process.env.PGDATABASE !== "donana_dev"
) {
  throw new Error("Este script é exclusivo do PostgreSQL local donana_dev.");
}

const { auth } = await import("../src/lib/auth.js");
const { db } = await import("../src/lib/db.js");
const migrationName = process.argv[3] || "001_better_auth";
if (!/^\d{3}_[a-z0-9_]+$/.test(migrationName)) throw new Error("Nome de migração inválido.");
const migrationPath = `migrations/${migrationName}.sql`;

try {
  console.log(`Banco: ${process.env.PGDATABASE} (${process.env.PGHOST})`);
  const plan = await getMigrations(auth.options);
  if (plan.unsafeChanges.length || plan.schemaProblems.length) {
    throw new Error([...plan.unsafeChanges, ...plan.schemaProblems].join("\n"));
  }

  const pending = plan.toBeCreated.length + plan.toBeAdded.length +
    plan.toBeAddedIndexes.length;
  console.log("Tabelas a criar:", plan.toBeCreated.map(({ table }) => table));
  console.log("Tabelas a alterar:", plan.toBeAdded.map(({ table }) => table));
  console.log("Índices adicionais:", plan.toBeAddedIndexes.length);

  if (!pending) {
    console.log("Esquema atualizado. Nenhuma alteração necessária.");
  } else if (mode !== "check") {
    const sql = await plan.compileMigrations();
    if (mode === "generate") {
      await mkdir("migrations", { recursive: true });
      // Never overwrite an existing migration history file.
      await writeFile(migrationPath, sql + "\n", { flag: "wx" });
      console.log(`SQL gerado: ${migrationPath}. Revise antes de aplicar.`);
    } else {
      const reviewedSql = await readFile(migrationPath, "utf8");
      if (reviewedSql.trim() !== sql.trim()) {
        throw new Error("O esquema mudou desde a geração do SQL. Revise a migração.");
      }
      let afterSql = "";
      try {
        afterSql = await readFile(`migrations/${migrationName}.after.sql`, "utf8");
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
      const client = await db.connect();
      try {
        await client.query("BEGIN");
        await client.query("SET LOCAL lock_timeout = '5s'");
        await client.query(reviewedSql);
        if (afterSql) await client.query(afterSql);
        await client.query("COMMIT");
        console.log("Migração aplicada com sucesso.");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    }
  }
} catch (error) {
  console.error("Falha na migração:", error.code || error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
