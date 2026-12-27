const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const formatoHorario = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function emailValido(valor) {
  return valor.length <= 254 && formatoEmail.test(valor);
}

function telefoneValido(valor, celular = false) {
  const numero = valor.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  const formato = celular ? /^[1-9]{2}9\d{8}$/ : /^[1-9]{2}[2-5]\d{7}$/;
  return valor.length <= 25 && /^\+?[\d\s().-]+$/.test(valor) && formato.test(numero);
}

function linkHttps(valor) {
  try {
    const url = new URL(valor);
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function linkGoogleMapsValido(valor) {
  const url = linkHttps(valor);
  return url?.origin === "https://www.google.com" && url.pathname === "/maps/embed" && Boolean(url.searchParams.get("pb"));
}

export const maximoObservacoes = 100;
export const camposOpcionais = ["email", "observacoes"];

export const camposEmpresa = {
  endereco: ["Informe um endereço entre 15 e 120 caracteres.", (valor) => valor.length >= 15 && valor.length <= 120],
  telefone: ["Informe um telefone fixo válido com DDD.", telefoneValido],
  celular: ["Informe um celular válido com DDD.", (valor) => telefoneValido(valor, true)],
  email: ["Informe um e-mail válido ou deixe o campo em branco.", (valor) => !valor || emailValido(valor)],
  horarioAb: ["Informe um horário de abertura válido.", (valor) => formatoHorario.test(valor)],
  horarioFe: ["Informe um horário de fechamento válido.", (valor) => formatoHorario.test(valor)],
  observacoes: [
    `As observações devem ter no máximo ${maximoObservacoes} caracteres.`,
    (valor) => valor.length <= maximoObservacoes,
  ],
  linkWhatsapp: ["Informe um link HTTPS para o WhatsApp.", linkHttps],
  linkInstagram: ["Informe um link HTTPS para o Instagram.", linkHttps],
  linkFacebook: ["Informe um link HTTPS para o Facebook.", linkHttps],
  linkGoogleMaps: ["Informe o link de incorporação do Google Maps.", linkGoogleMapsValido],
  emailDestinatario: ["Informe um e-mail válido para receber as mensagens do formulário.", emailValido],
};

export function validarCampoEmpresa(campo, valor) {
  const [mensagem, valido] = camposEmpresa[campo];
  if (typeof valor !== "string" || !valido(valor.trim())) return mensagem;
  return true;
}
