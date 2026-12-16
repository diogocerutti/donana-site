export const tamanhoMaximoNomeCardapio = 120;
export const tamanhoMaximoPdf = 20 * 1024 * 1024;
export const tipoPdf = "application/pdf";

export function idCardapioValido(id) {
  return Number.isInteger(id) && id > 0 && id <= 2147483647;
}
