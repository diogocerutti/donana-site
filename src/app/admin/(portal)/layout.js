import { requirePanelUser } from "@/lib/authorization";
import AdminShell from "./admin-shell";

export default async function AdminLayout({ children }) {
  const user = await requirePanelUser();
  // return <AdminShell user={user}>{children}</AdminShell>;
  return <AdminShell>{children}</AdminShell>;
}
