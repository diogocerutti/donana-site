import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

export async function readMigrations(directory) {
  const files = await readdir(directory);
  const names = files.filter(name => /^\d{3}_[a-z0-9_]+\.sql$/.test(name)).sort();
  if (new Set(names.map(name => name.slice(0, 3))).size !== names.length) {
    throw new Error("Existem migrações com o mesmo número.");
  }
  for (const name of files.filter(name => name.endsWith(".after.sql"))) {
    if (!names.includes(name.replace(".after.sql", ".sql"))) {
      throw new Error(`Migração complementar sem arquivo principal: ${name}`);
    }
  }
  const migrations = [];
  for (const name of names) {
    const parts = [];
    for (const file of [name, name.replace(/\.sql$/, ".after.sql")]) {
      if (files.includes(file)) {
        const sql = (await readFile(join(directory, file), "utf8")).replace(/\r\n/g, "\n");
        parts.push({ file, sql });
      }
    }
    migrations.push({
      name,
      parts,
      checksum: createHash("sha256").update(JSON.stringify(parts)).digest("hex"),
    });
  }
  return migrations;
}

export function pendingMigrations(migrations, applied) {
  // Applied files must be an unchanged prefix of the versioned history.
  for (let index = 0; index < applied.length; index++) {
    const recorded = applied[index];
    const expected = migrations[index];
    if (!expected || expected.name !== recorded.name || expected.checksum !== recorded.checksum) {
      throw new Error(`Histórico divergente em ${recorded.name}. Preserve os arquivos aplicados e crie uma nova migração.`);
    }
  }
  return migrations.slice(applied.length);
}
