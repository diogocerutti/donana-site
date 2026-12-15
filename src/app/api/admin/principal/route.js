import { authorizeMutation } from "@/lib/session";
import { salvarPrincipal } from "@/lib/principal";
import { camposPrincipal, validarQuantidadeImagens, validarTextoPrincipal } from "@/lib/validacao-principal";

export const runtime = "nodejs";

export async function PUT(request) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;

    const entrada = await request.json().catch(() => null);
    if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
      return Response.json({ mensagem: "Solicitação inválida." }, { status: 400 });
    }

    const dados = {};
    for (const campo of Object.keys(camposPrincipal)) {
      const valor = entrada[campo];
      const erro = validarTextoPrincipal(campo, valor);
      if (erro !== true) {
        return Response.json({ campo, mensagem: erro }, { status: 422 });
      }
      dados[campo] = valor.trim();
    }

    const ids = entrada.imagens;
    if (!Array.isArray(ids)) {
      return Response.json({ campo: "imagens", mensagem: "Selecione as imagens do carrossel." }, { status: 422 });
    }
    const quantidadeValida = validarQuantidadeImagens(ids.length);
    if (quantidadeValida !== true) {
      return Response.json({ campo: "imagens", mensagem: quantidadeValida }, { status: 422 });
    }
    if (ids.some(id => !Number.isInteger(id) || id < 1 || id > 2147483647) || new Set(ids).size !== ids.length) {
      return Response.json({ campo: "imagens", mensagem: "Selecione imagens válidas e distintas." }, { status: 422 });
    }

    if (!await salvarPrincipal(dados, ids)) {
      return Response.json({ campo: "imagens", mensagem: "Uma das imagens selecionadas está indisponível." }, { status: 422 });
    }
    return Response.json({ dados }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ mensagem: "Não foi possível salvar a página principal." }, { status: 503 });
  }
}
