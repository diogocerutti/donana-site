import "server-only";
import { auth } from "./auth.js";
import { db } from "./db.js";

// No persistent cache: active/role changes must apply to the next request.
export async function getActiveSession(headers) {
  const session = await auth.api.getSession({ headers, query: { disableCookieCache: true } });
  if (!session) return null;
  const { rows } = await db.query(
    'SELECT id, name, email, username, role, active FROM "user" WHERE id = $1',
    [session.user.id],
  );
  const user = rows[0];
  if (!user?.active || !["administrador", "operador"].includes(user.role)) {
    await db.query('DELETE FROM "session" WHERE "userId" = $1', [session.user.id]);
    return null;
  }
  return { ...session, user };
}

export function canManageUsers(user) {
  return user?.active === true && user.role === "administrador";
}

// Reuse at the start of future protected Route Handlers, not just in the UI.
export async function authorizeRequest(request, { manageUsers = false } = {}) {
  const session = await getActiveSession(request.headers);
  if (!session) return { response: Response.json({ mensagem: "Faça login para continuar." }, { status: 401 }) };
  if (manageUsers && !canManageUsers(session.user)) {
    return { response: Response.json({ mensagem: "Acesso não permitido." }, { status: 403 }) };
  }
  return { session };
}

export async function authorizeMutation(request) {
  const access = await authorizeRequest(request);
  if (access.response) return access;

  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  const origin = new URL(process.env.BETTER_AUTH_URL || `${url.protocol}//${host}`).origin;
  if (request.headers.get("origin") !== origin) {
    return { response: Response.json({ mensagem: "Origem da solicitação inválida." }, { status: 403 }) };
  }
  return access;
}
