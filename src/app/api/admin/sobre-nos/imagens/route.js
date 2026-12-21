import { authorizeMutation } from "@/lib/session";
import { enviarImagem } from "@/lib/upload-midia";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;
    return await enviarImagem(request, "ambiente", "O arquivo não é uma imagem válida para a galeria.");
  } catch (error) {
    console.error("Falha no envio da foto do ambiente:", error.name);
    return Response.json({ mensagem: "Não foi possível enviar a imagem. Tente novamente." }, { status: 503 });
  }
}
