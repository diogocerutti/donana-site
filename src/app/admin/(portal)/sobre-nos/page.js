import { requirePanelUser } from "@/lib/authorization";
import { getSobreNos } from "@/lib/sobre-nos";
import FormularioPagina from "../_components/formulario-pagina";

export default async function Sobre() {
  await requirePanelUser();
  return <FormularioPagina pagina="sobre-nos" valoresIniciais={await getSobreNos()} />;
}
