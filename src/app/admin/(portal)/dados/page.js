import { requirePanelUser } from "@/lib/authorization";
import { getEmailDestinatario, getEmpresaPublica } from "@/lib/empresa";
import DadosForm from "./dados-form";

export default async function DadosPage() {
  await requirePanelUser();
  const [empresa, emailDestinatario] = await Promise.all([
    getEmpresaPublica(),
    getEmailDestinatario(),
  ]);
  // O cadastro antigo contém um apóstrofo após o número do celular.
  const celular = empresa.celular.replace(/'$/, "");
  return <DadosForm valoresIniciais={{ ...empresa, celular, emailDestinatario }} />;
}
