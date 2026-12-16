import { salvarCardapio } from "@/lib/cardapios";
import { idCardapioValido, tamanhoMaximoNomeCardapio } from "@/lib/validacao-cardapios";

export function erroCardapio(mensagem, status) {
  return Response.json({ mensagem }, { status });
}

export async function gravarCardapio(request, id) {
  const entrada = await request.json().catch(() => null);
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroCardapio("Solicitação inválida.", 400);
  }
  const nome = typeof entrada.nome === "string" ? entrada.nome.trim() : "";
  if (!nome || nome.length > tamanhoMaximoNomeCardapio || nome.includes("\0")) {
    return erroCardapio(`Informe um nome de até ${tamanhoMaximoNomeCardapio} caracteres.`, 422);
  }
  const { imagem, arquivo, ativo } = entrada;
  if (typeof ativo !== "boolean" || [imagem, arquivo].some(midia => midia !== null && !idCardapioValido(midia))) {
    return erroCardapio("Informe o estado e os anexos do cardápio.", 422);
  }

  const resultado = await salvarCardapio(id, { nome, imagem, arquivo, ativo });
  if (resultado.midiaInvalida) return erroCardapio("A imagem ou o PDF está indisponível ou tem o tipo errado.", 422);
  if (!resultado.cardapio) return erroCardapio("Cardápio não encontrado.", 404);
  return Response.json({ cardapio: resultado.cardapio }, { status: id === null ? 201 : 200 });
}
