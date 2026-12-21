import "server-only";
import { buscarMarcaComGaleria, salvarMarcaComGaleria } from "./galeria-marca.js";

const localAmbiente = "sobre-nos.ambiente";

export async function getSobreNos() {
  const { sobre, imagens } = await buscarMarcaComGaleria(localAmbiente);
  return { sobre, imagens };
}

export function salvarSobreNos(sobre, ids) {
  return salvarMarcaComGaleria(localAmbiente, ids, client =>
    client.query("UPDATE public.marca SET sobre = $1 WHERE id = 1", [sobre])
  );
}
