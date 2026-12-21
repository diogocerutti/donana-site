import "server-only";

import { connection } from "next/server";
import { db } from "./db.js";
import { apresentarMidia } from "./midia.js";
import { tiposImagem } from "./validacao-midia.js";

export async function buscarMarcaComGaleria(local) {
  await connection();
  const { rows: [registro] } = await db.query(`
    SELECT marca.titulo, marca.missao, marca."visão" AS visao, marca.valores, marca.sobre,
           COALESCE((
             SELECT json_agg(json_build_object('id', midia.id, 'chave_s3', midia.chave_s3,
                                              'texto_alternativo', uso.texto_alternativo) ORDER BY uso.ordem)
             FROM public.midia_uso AS uso
             JOIN public.midia AS midia ON midia.id = uso.midia_id
             WHERE uso.local = $1
           ), '[]'::json) AS imagens
    FROM public.marca AS marca
    WHERE marca.id = 1
  `, [local]);
  if (!registro) throw new Error("Registro da marca ausente.");
  return { ...registro, imagens: registro.imagens.map(apresentarMidia) };
}

export async function salvarMarcaComGaleria(local, ids, atualizarMarca) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    // A atualização bloqueia a linha da marca até a gravação de todas as fotos.
    const marca = await atualizarMarca(client);
    if (!marca.rowCount) throw new Error("Registro da marca ausente.");

    const midias = await client.query(`
      SELECT id FROM public.midia
      WHERE id = ANY($1::integer[]) AND tipo_mime = ANY($2::text[])
      FOR KEY SHARE
    `, [ids, tiposImagem]);
    if (midias.rowCount !== ids.length) {
      await client.query("ROLLBACK");
      return false;
    }

    // Remove os vínculos desta galeria sem apagar arquivos usados em outras páginas.
    const { rows } = await client.query(`
      DELETE FROM public.midia_uso WHERE local = $1
      RETURNING midia_id, texto_alternativo
    `, [local]);
    const textos = new Map(rows.map(({ midia_id, texto_alternativo }) => [midia_id, texto_alternativo]));
    await client.query(`
      INSERT INTO public.midia_uso (midia_id, local, ordem, texto_alternativo)
      SELECT midia_id, $1, ordem, texto_alternativo
      FROM unnest($2::integer[], $3::text[]) WITH ORDINALITY AS novos(midia_id, texto_alternativo, ordem)
    `, [local, ids, ids.map(id => textos.get(id) ?? "")]);
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
