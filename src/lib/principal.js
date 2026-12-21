import "server-only";
import { buscarMarcaComGaleria, salvarMarcaComGaleria } from "./galeria-marca.js";

const localCarrossel = "inicio.carrossel";

export async function getPrincipal() {
  const { titulo, missao, visao, valores, imagens } = await buscarMarcaComGaleria(localCarrossel);
  return { titulo, missao, visao, valores, imagens };
}

export function salvarPrincipal(dados, ids) {
  return salvarMarcaComGaleria(localCarrossel, ids, client => client.query(`
    UPDATE public.marca
    SET titulo = $1, missao = $2, "visão" = $3, valores = $4
    WHERE id = 1
  `, [dados.titulo, dados.missao, dados.visao, dados.valores]));
}
