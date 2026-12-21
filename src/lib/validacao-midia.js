export const tamanhoMaximoImagem = 4 * 1024 * 1024;
export const tiposImagem = ["image/jpeg", "image/png", "image/webp"];

export function idsImagensValidos(ids) {
  return Array.isArray(ids)
    && ids.every(id => Number.isInteger(id) && id > 0 && id <= 2147483647)
    && new Set(ids).size === ids.length;
}
