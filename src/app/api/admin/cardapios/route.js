import { authorizeMutation } from "@/lib/session";
import { erroCardapio, gravarCardapio } from "./respostas";

export async function POST(request) {
  try {
    const { response } = await authorizeMutation(request);
    return response ?? await gravarCardapio(request, null);
  } catch {
    return erroCardapio("Não foi possível criar o cardápio.", 503);
  }
}
