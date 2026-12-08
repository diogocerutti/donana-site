import { requirePanelUser } from "@/lib/authorization";
import { getEmailDestinatario, getEmpresaPublica } from "@/lib/empresa";
import DadosForm from "./dados-form";

export default async function DadosPage() {
  await requirePanelUser();
  const [empresa, emailDestinatario] = await Promise.all([
    getEmpresaPublica(),
    getEmailDestinatario(),
  ]);
  return <DadosForm valoresIniciais={{ ...empresa, emailDestinatario }} />;
}
