export const minimoImagens = 1;
export const maximoImagens = 7;
export const minimoCaracteresPrincipal = 10;
export const tamanhoMaximoImagem = 4 * 1024 * 1024;
export const tiposImagem = ["image/jpeg", "image/png", "image/webp"];

export const camposPrincipal = {
  titulo: { rotulo: "Título principal", maximo: 100 },
  missao: { rotulo: "Missão", maximo: 300 },
  visao: { rotulo: "Visão", maximo: 300 },
  valores: { rotulo: "Valores", maximo: 300 },
};

export function validarTextoPrincipal(campo, valor) {
  const { rotulo, maximo } = camposPrincipal[campo];
  const tamanho = typeof valor === "string" ? valor.trim().length : 0;
  return (tamanho >= minimoCaracteresPrincipal && tamanho <= maximo)
    || `${rotulo} deve ter entre ${minimoCaracteresPrincipal} e ${maximo} caracteres.`;
}

export function validarQuantidadeImagens(quantidade) {
  return (quantidade >= minimoImagens && quantidade <= maximoImagens)
    || `Selecione entre ${minimoImagens} e ${maximoImagens} imagens para o carrossel.`;
}
