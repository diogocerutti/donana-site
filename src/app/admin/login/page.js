import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/session";
import LoginForm from "./login-form";

export default async function LoginPage() {
  // if (await getActiveSession(await headers())) redirect("/admin/principal");
  return <LoginForm />;
}
