import { redirect } from "next/navigation";
import { requirePanelUser } from "@/lib/authorization";

export default async function AdminPage() {
  // await requirePanelUser();
  redirect("/admin/principal");
}
