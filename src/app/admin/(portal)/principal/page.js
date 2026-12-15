import { requirePanelUser } from "@/lib/authorization";
import { getPrincipal } from "@/lib/principal";
import PrincipalForm from "./principal-form";

export default async function Principal() {
  await requirePanelUser();
  return <PrincipalForm valoresIniciais={await getPrincipal()} />;
}
