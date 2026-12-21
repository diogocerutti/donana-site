export const minimoCaracteresSobre = 10;
export const maximoCaracteresSobre = 400;
export const maximoImagensAmbiente = 20;

export function validarSobre(valor) {
  const texto = typeof valor === "string" ? valor.trim() : "";
  if (!texto) return "O campo Sobre é obrigatório.";
  return (texto.length >= minimoCaracteresSobre && texto.length <= maximoCaracteresSobre)
    || `Sobre deve ter entre ${minimoCaracteresSobre} e ${maximoCaracteresSobre} caracteres.`;
}

export function validarQuantidadeAmbiente(quantidade) {
  return quantidade <= maximoImagensAmbiente
    || `A galeria aceita até ${maximoImagensAmbiente} imagens.`;
}
