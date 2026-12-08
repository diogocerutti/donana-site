import { getEmpresaPublica } from "@/lib/empresa";
import Contato from "./contato-client";

export default async function ContatoPage() {
  const empresa = await getEmpresaPublica();
  return <Contato empresa={empresa} />;
}
