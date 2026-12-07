import "server-only";

import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { db } from "./db.js";

export const auth = betterAuth({
  database: db,

  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  user: {
    additionalFields: {
      role: { type: "string", required: true, defaultValue: "operador", input: false },
      active: { type: "boolean", required: true, defaultValue: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 8,
    disableSessionRefresh: true,
    cookieCache: { enabled: false },
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 60,
    customRules: { "/sign-in/*": { window: 60, max: 5 } },
  },
  advanced: {
    database: { generateId: "serial" },
    // Outside Vercel, use a shared bucket until a trusted proxy is configured.
    ipAddress: { ipAddressHeaders: process.env.VERCEL ? ["x-vercel-forwarded-for"] : [] },
    defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const { rows } = await db.query(
            'SELECT active, role FROM "user" WHERE id = $1', [session.userId],
          );
          if (!rows[0]?.active || !["administrador", "operador"].includes(rows[0].role)) {
            throw new APIError("UNAUTHORIZED", { message: "Usuário ou senha inválidos." });
          }
        },
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  },

  plugins: [username()],
});
