import { authorizeMutation } from "@/lib/session";
import { salvarEmpresa } from "@/lib/empresa";
import { camposEmpresa, camposOpcionais, validarCampoEmpresa } from "@/lib/validacao-empresa";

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
    for (const campo of Object.keys(camposEmpresa)) {
      const valor = camposOpcionais.includes(campo) ? entrada[campo] ?? "" : entrada[campo];
      const erro = validarCampoEmpresa(campo, valor);
      if (erro !== true) {
        return Response.json({ campo, mensagem: erro }, { status: 422 });
      }
      dados[campo] = valor.trim();
    }

    await salvarEmpresa(dados);
    return Response.json({ dados }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ mensagem: "Não foi possível salvar os dados da empresa." }, { status: 503 });
  }
}
