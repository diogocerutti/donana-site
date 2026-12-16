import { authorizeMutation } from "@/lib/session";
import { excluirCardapio } from "@/lib/cardapios";
import { idCardapioValido } from "@/lib/validacao-cardapios";
import { erroCardapio, gravarCardapio } from "../respostas";

export async function PUT(request, { params }) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;

    const id = Number((await params).id);
    if (!idCardapioValido(id)) return erroCardapio("ID de cardápio inválido.", 400);
    return await gravarCardapio(request, id);
  } catch {
    return erroCardapio("Não foi possível salvar o cardápio.", 503);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;

    const id = Number((await params).id);
    if (!idCardapioValido(id)) return erroCardapio("ID de cardápio inválido.", 400);
    if (!await excluirCardapio(id)) return erroCardapio("Cardápio não encontrado.", 404);
    return new Response(null, { status: 204 });
  } catch {
    return erroCardapio("Não foi possível excluir o cardápio.", 503);
  }
}
