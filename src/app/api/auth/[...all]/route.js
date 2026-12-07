import { auth } from "@/lib/auth";
import { getActiveSession } from "@/lib/session";

export const runtime = "nodejs";

async function handle(request) {
  const path = new URL(request.url).pathname.replace(/\/$/, "");
  const allowed = request.method === "GET"
    ? ["/api/auth/get-session"]
    : ["/api/auth/sign-in/email", "/api/auth/sign-in/username", "/api/auth/sign-out"];
  // No public signup, profile updates or account management in this phase.
  if (!allowed.includes(path)) return new Response(null, { status: 404 });
  try {
    if (path === "/api/auth/get-session") {
      const session = await getActiveSession(request.headers);
      return Response.json(session, { headers: { "Cache-Control": "no-store" } });
    }
    // Better Auth validates origin/CSRF and manages signed HttpOnly cookies.
    const response = await auth.handler(request);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return Response.json({ message: "Serviço de autenticação indisponível." }, { status: 503 });
  }
}

export const GET = handle;
export const POST = handle;
