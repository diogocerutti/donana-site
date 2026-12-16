import { authorizeMutation } from "@/lib/session";
import { enviarImagem } from "@/lib/upload-midia";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;
    return await enviarImagem(request, "carrossel", "O arquivo não é uma imagem válida para o carrossel.");
  } catch (error) {
    console.error("Falha no upload do carrossel:", error.name);
    return Response.json({ mensagem: "Não foi possível enviar a imagem. Tente novamente." }, { status: 503 });
  }
}
