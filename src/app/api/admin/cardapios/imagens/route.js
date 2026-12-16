import { authorizeMutation } from "@/lib/session";
import { enviarImagem } from "@/lib/upload-midia";
import { erroCardapio } from "../respostas";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;
    return await enviarImagem(request, "menu", "O arquivo não é uma imagem válida.");
  } catch (error) {
    console.error("Falha no upload da imagem do cardápio:", error.name);
    return erroCardapio("Não foi possível enviar a imagem do cardápio.", 503);
  }
}
