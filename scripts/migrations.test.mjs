import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getDatabaseConfig } from "../src/lib/database-config.mjs";
import { readMigrations, pendingMigrations } from "./lib/migrations.mjs";

const env = {
  DATABASE_URL: "postgresql://test:p%40ss@ep-example-pooler.region.aws.neon.tech/app?sslmode=require&channel_binding=require",
  DATABASE_URL_UNPOOLED: "postgresql://test:p%40ss@ep-example.region.aws.neon.tech/app?sslmode=require",
};

test("Neon uses full certificate verification without changing credentials or pooling", () => {
  const url = new URL(getDatabaseConfig({ env }).connectionString);
  assert.equal(url.searchParams.get("sslmode"), "verify-full");
  assert.equal(url.searchParams.get("channel_binding"), "require");
  assert.equal(url.password, "p%40ss");
  assert.ok(url.hostname.includes("-pooler."));
  const direct = new URL(getDatabaseConfig({ env, direct: true }).connectionString);
  assert.equal(direct.searchParams.get("sslmode"), "verify-full");
  assert.ok(!direct.hostname.includes("-pooler."));
});

test("migration connection cannot silently fall back to a pooled URL", () => {
  assert.throws(() => getDatabaseConfig({ env: { DATABASE_URL: env.DATABASE_URL }, direct: true }), /UNPOOLED/);
  assert.throws(() => getDatabaseConfig({ env: { ...env, DATABASE_URL_UNPOOLED: env.DATABASE_URL }, direct: true }), /direta/);
});

test("local PostgreSQL remains available without cloud variables", () => {
  const config = getDatabaseConfig({ env: {
    PGHOST: "localhost", PGPORT: "5432", PGDATABASE: "donana_dev", PGUSER: "test", PGPASSWORD: "test",
  } });
  assert.equal(config.host, "localhost");
  assert.equal(config.port, 5432);
  assert.equal(config.ssl, undefined);
});

test("invalid URL errors do not expose secrets", () => {
  assert.throws(() => getDatabaseConfig({ env: { DATABASE_URL: "SECRET_INVALID_URL" } }), error =>
    error.message === "URL de conexão PostgreSQL inválida." && !error.input);
});

test("ordered migrations include after SQL and hash identically on Windows/Linux", async () => {
  const directory = await mkdtemp(join(tmpdir(), "donana-migrations-"));
  try {
    await writeFile(join(directory, "001_initial.sql"), "SELECT 1;\r\n");
    await writeFile(join(directory, "001_initial.after.sql"), "SELECT 2;\r\n");
    await writeFile(join(directory, "002_next.sql"), "SELECT 3;\n");
    const windows = await readMigrations(directory);
    assert.deepEqual(windows[0].parts.map(part => part.file), ["001_initial.sql", "001_initial.after.sql"]);
    await writeFile(join(directory, "001_initial.sql"), "SELECT 1;\n");
    await writeFile(join(directory, "001_initial.after.sql"), "SELECT 2;\n");
    const linux = await readMigrations(directory);
    assert.equal(windows[0].checksum, linux[0].checksum);
    assert.equal(pendingMigrations(linux, [windows[0]])[0].name, "002_next.sql");
    assert.deepEqual(pendingMigrations(linux, linux), []);
    await writeFile(join(directory, "001_initial.after.sql"), "SELECT 4;\n");
    assert.throws(() => pendingMigrations(windows, [{ ...windows[0], checksum: "changed" }]), /divergente/);
    assert.throws(() => pendingMigrations(windows, [windows[1]]), /divergente/);
    assert.notEqual((await readMigrations(directory))[0].checksum, windows[0].checksum);
  } finally {
    assert.ok(directory.startsWith(join(tmpdir(), "donana-migrations-")));
    await rm(directory, { recursive: true, force: true });
  }
});
