import { requirePanelUser } from "@/lib/authorization";
import { buscarCardapios } from "@/lib/cardapios";
import Cardapios from "./cardapios";

export default async function CardapiosPage() {
  await requirePanelUser();
  return <Cardapios iniciais={await buscarCardapios()} />;
}
