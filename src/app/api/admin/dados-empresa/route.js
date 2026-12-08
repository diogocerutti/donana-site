import { authorizeRequest } from "@/lib/session";
import { salvarEmpresa } from "@/lib/empresa";
import { camposEmpresa, validarCampoEmpresa } from "@/lib/validacao-empresa";

export const runtime = "nodejs";

export async function PUT(request) {
  try {
    const { response } = await authorizeRequest(request);
    if (response) return response;

    const url = new URL(request.url);
    const host = request.headers.get("host") || url.host;
    const origem = new URL(process.env.BETTER_AUTH_URL || `${url.protocol}//${host}`).origin;
    if (request.headers.get("origin") !== origem) {
      return Response.json({ mensagem: "Origem da solicitação inválida." }, { status: 403 });
    }

    const entrada = await request.json().catch(() => null);
    if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
      return Response.json({ mensagem: "Solicitação inválida." }, { status: 400 });
    }

    const dados = {};
    for (const campo of Object.keys(camposEmpresa)) {
      const valor = campo === "email" ? entrada.email ?? "" : entrada[campo];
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
