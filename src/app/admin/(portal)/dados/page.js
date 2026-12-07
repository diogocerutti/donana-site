import { requirePanelUser } from "@/lib/authorization";
import DadosForm from "./dados-form";

export default async function DadosPage() {
  // await requirePanelUser();
  return <DadosForm />;
}
