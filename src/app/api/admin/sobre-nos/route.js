import { authorizeMutation } from "@/lib/session";
import { salvarSobreNos } from "@/lib/sobre-nos";
import { idsImagensValidos } from "@/lib/validacao-midia";
import { validarQuantidadeAmbiente, validarSobre } from "@/lib/validacao-sobre-nos";

export const runtime = "nodejs";

function invalido(campo, mensagem) {
  return Response.json({ campo, mensagem }, { status: 422 });
}

export async function PUT(request) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;

    const entrada = await request.json().catch(() => null);
    if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
      return Response.json({ mensagem: "Solicitação inválida." }, { status: 400 });
    }
    const erro = validarSobre(entrada.sobre);
    if (erro !== true) return invalido("sobre", erro);

    const { imagens } = entrada;
    if (!Array.isArray(imagens)) return invalido("imagens", "Informe as imagens do ambiente.");
    const quantidade = validarQuantidadeAmbiente(imagens.length);
    if (quantidade !== true) return invalido("imagens", quantidade);
    if (!idsImagensValidos(imagens)) return invalido("imagens", "Selecione imagens válidas e distintas.");

    const sobre = entrada.sobre.trim();
    if (!await salvarSobreNos(sobre, imagens)) {
      return invalido("imagens", "Uma das imagens selecionadas está indisponível.");
    }
    return Response.json({ dados: { sobre } }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Falha ao salvar Sobre Nós:", error.code || error.name);
    return Response.json({ mensagem: "Não foi possível salvar a página Sobre Nós." }, { status: 503 });
  }
}
