import nextEnv from "@next/env";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";

nextEnv.loadEnvConfig(process.cwd(), true);
if (process.env.DATABASE_URL || process.env.PGDATABASE !== "donana_dev" || !["localhost", "127.0.0.1"].includes(process.env.PGHOST)) {
  throw new Error("Teste exclusivo do banco local donana_dev.");
}
const { db } = await import("../src/lib/db.js");
const { getActiveSession, authorizeRequest } = await import("../src/lib/session.js");
const base = process.env.BETTER_AUTH_URL;
assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname));
const password = randomUUID() + "Aa!";
const suffix = randomUUID().replaceAll("-", "").slice(0, 12);
const users = [
  { username: `testadmin${suffix}`, role: "administrador", active: true },
  { username: `testoperator${suffix}`, role: "operador", active: true },
  { username: `testinactive${suffix}`, role: "operador", active: false },
];
const cookieOf = response => response.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
async function call(path, { body, cookie, origin = base, headers = {} } = {}) {
  return fetch(`${base}${path}`, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", Origin: origin, ...(cookie ? { Cookie: cookie } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
}
const emailLogin = user => ({ email: `${user.username}@example.com`, password });
try {
  const { rows: idColumns } = await db.query(`
    SELECT table_name, data_type, is_identity FROM information_schema.columns
    WHERE table_schema = 'public' AND column_name = 'id'
      AND table_name IN ('user', 'account', 'session', 'verification', 'rateLimit')
      AND table_name IN ('user', 'account', 'session', 'verification', 'rateLimit')
  `);
  assert.equal(idColumns.length, 5);
  for (const column of idColumns) {
    assert.equal(column.data_type, "integer", column.table_name);
    assert.equal(column.is_identity, "YES", column.table_name);
  }
  const hash = await hashPassword(password);
  for (const user of users) {
    const { rows } = await db.query('INSERT INTO "user" (name, email, "emailVerified", username, "displayUsername", role, active) VALUES ($1,$2,true,$1,$1,$3,$4) RETURNING id',
      [user.username, `${user.username}@example.com`, user.role, user.active]);
    user.id = rows[0].id;
    assert.ok(Number.isInteger(user.id));
    const { rows: accounts } = await db.query('INSERT INTO "account" ("accountId", "providerId", "userId", password, "updatedAt") VALUES ($1,\'credential\',$2,$3,NOW()) RETURNING id',
      [String(user.id), user.id, hash]);
    assert.ok(Number.isInteger(accounts[0].id));
  }
  assert.ok(users[1].id > users[0].id && users[2].id > users[1].id);
  const [admin, operator, inactive] = users;
  const noSession = await authorizeRequest(new Request(`${base}/api/admin/test`));
  assert.equal(noSession.response.status, 401);
  let response = await call("/api/auth/sign-up/email", { body: { ...emailLogin(admin), name: "Test" } });
  assert.equal(response.status, 404);
  response = await call("/api/auth/sign-in/email", { body: emailLogin(admin), origin: "https://untrusted.example" });
  assert.equal(response.status, 403);
  response = await call("/api/auth/sign-in/email", { body: { ...emailLogin(admin), password: "invalid-password" } });
  assert.equal(response.status, 401);
  response = await call("/api/auth/sign-in/email", { body: emailLogin(admin) });
  assert.equal(response.status, 200, await response.clone().text());
  assert.match(response.headers.get("set-cookie"), /httponly/i);
  assert.match(response.headers.get("set-cookie"), /samesite=lax/i);
  const adminCookie = cookieOf(response);
  const adminSession = await getActiveSession(new Headers({ cookie: adminCookie }));
  assert.equal(adminSession.user.role, "administrador");
  assert.ok(new Date(adminSession.session.expiresAt) - Date.now() <= 8 * 3600000);
  assert.ok((await authorizeRequest(new Request(`${base}/api/admin/users`, { headers: { cookie: adminCookie } }), { manageUsers: true })).session);
  response = await call("/admin/principal", { cookie: adminCookie });
  assert.equal(response.status, 200);
  assert.ok((await response.text()).includes(admin.username));
  response = await call("/admin/login", { cookie: adminCookie });
  assert.equal(response.headers.get("location"), "/admin/principal");
  response = await call("/api/auth/sign-in/username", { body: { username: operator.username, password } });
  assert.equal(response.status, 200, await response.clone().text());
  const operatorCookie = cookieOf(response);
  assert.equal((await authorizeRequest(new Request(`${base}/api/admin/users`, { headers: { cookie: operatorCookie } }), { manageUsers: true })).response.status, 403);
  assert.ok((await authorizeRequest(new Request(`${base}/api/admin/data`, { headers: { cookie: operatorCookie } }))).session);
  response = await call("/admin/principal", { cookie: operatorCookie });
  assert.equal(response.status, 200);
  assert.ok((await response.text()).includes("Operador"));
  response = await call("/api/auth/update-user", { body: { role: "administrador", active: true }, cookie: operatorCookie });
  assert.equal(response.status, 404);
  response = await call("/api/auth/sign-in/username", { body: { username: inactive.username, password } });
  assert.equal(response.status, 401);
  await db.query('UPDATE "user" SET active = false WHERE id = $1', [operator.id]);
  assert.equal(await getActiveSession(new Headers({ cookie: operatorCookie })), null);
  await db.query('UPDATE "user" SET active = true WHERE id = $1', [operator.id]);
  assert.equal(await getActiveSession(new Headers({ cookie: operatorCookie })), null);
  assert.equal(await getActiveSession(new Headers({ cookie: adminCookie.replace("session_token=", "session_token=invalid") })), null);
  response = await call("/api/auth/sign-out", { body: {}, cookie: adminCookie });
  assert.equal(response.status, 200);
  assert.equal(await getActiveSession(new Headers({ cookie: adminCookie })), null);
  response = await call("/api/auth/sign-in/username", { body: { username: admin.username, password } });
  assert.equal(response.status, 200);
  const freshCookie = cookieOf(response);
  await db.query('UPDATE "session" SET "expiresAt" = NOW() - interval \'1 second\' WHERE "userId" = $1', [admin.id]);
  assert.equal(await getActiveSession(new Headers({ cookie: freshCookie })), null);
  response = await call("/api/auth/sign-in/username", { body: { username: admin.username, password } });
  assert.equal(response.status, 200);
  const roleCookie = cookieOf(response);
  await db.query('UPDATE "user" SET role = \'operador\' WHERE id = $1', [admin.id]);
  assert.equal(await getActiveSession(new Headers({ cookie: roleCookie })), null);
  for (const path of ["/admin", "/admin/principal", "/admin/menu", "/admin/dados", "/admin/contato", "/admin/sobre-nos"]) {
    response = await call(path);
    const html = await response.text();
    assert.ok(response.headers.get("location") === "/admin/login" || html.includes("NEXT_REDIRECT;replace;/admin/login"), `${path}: ${response.status}`);
  }
  let limited = false;
  for (let i = 0; i < 6; i++) {
    response = await call("/api/auth/sign-in/email", { body: { ...emailLogin(admin), password: "invalid-password" } });
    if (response.status === 429) { limited = true; break; }
  }
  assert.ok(limited);
  response = await call("/api/auth/sign-in/email", { body: emailLogin(admin), headers: { "x-forwarded-for": "203.0.113.99" } });
  assert.equal(response.status, 429);
  console.log("OK: email/username, cookies, roles, inactive, revocation, expiry, logout, CSRF, blocked signup, protected pages and rate limiting.");
} finally {
  // Delete only accounts inserted by this run; sessions/accounts cascade.
  for (const user of users) {
    if (user.id !== undefined) await db.query('DELETE FROM "user" WHERE id = $1', [user.id]);
  }
  await db.end();
}
