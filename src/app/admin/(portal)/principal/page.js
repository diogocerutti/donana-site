import { requirePanelUser } from "@/lib/authorization";
import { getPrincipal } from "@/lib/principal";
import FormularioPagina from "../_components/formulario-pagina";

export default async function Principal() {
  await requirePanelUser();
  return <FormularioPagina pagina="principal" valoresIniciais={await getPrincipal()} />;
}
