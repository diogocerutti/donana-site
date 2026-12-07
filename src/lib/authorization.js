import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getActiveSession, canManageUsers } from "./session.js";

export async function requirePanelUser({ manageUsers = false } = {}) {
  const session = await getActiveSession(await headers());
  if (!session) redirect("/admin/login");
  if (manageUsers && !canManageUsers(session.user)) redirect("/admin/principal");
  return session.user;
}
