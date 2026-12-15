import "server-only";

import { connection } from "next/server";
import { db } from "./db.js";
import { apresentarMidia } from "./midia.js";

const localCarrossel = "inicio.carrossel";

export async function getPrincipal() {
  await connection();
  const { rows: [registro] } = await db.query(`
    SELECT marca.titulo, marca.missao, marca."visão" AS visao, marca.valores,
           COALESCE((
             SELECT json_agg(json_build_object('id', midia.id, 'chave_s3', midia.chave_s3,
                                              'texto_alternativo', uso.texto_alternativo) ORDER BY uso.ordem)
             FROM public.midia_uso AS uso
             JOIN public.midia AS midia ON midia.id = uso.midia_id
             WHERE uso.local = $1
           ), '[]'::json) AS imagens
    FROM public.marca AS marca
    WHERE marca.id = 1
  `, [localCarrossel]);
  return { ...registro, imagens: registro.imagens.map(apresentarMidia) };
}

export async function salvarPrincipal(dados, ids) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const marca = await client.query("SELECT id FROM public.marca WHERE id = 1 FOR UPDATE");
    if (!marca.rowCount) throw new Error("Registro da marca ausente.");

    const midias = await client.query(`
      SELECT id FROM public.midia
      WHERE id = ANY($1::integer[]) AND tipo_mime IN ('image/jpeg', 'image/png', 'image/webp')
      FOR KEY SHARE
    `, [ids]);
    if (midias.rowCount !== ids.length) {
      await client.query("ROLLBACK");
      return false;
    }

    await client.query(`
      UPDATE public.marca
      SET titulo = $1, missao = $2, "visão" = $3, valores = $4
      WHERE id = 1
    `, [dados.titulo, dados.missao, dados.visao, dados.valores]);
    const { rows } = await client.query(`
      DELETE FROM public.midia_uso WHERE local = $1
      RETURNING midia_id, texto_alternativo
    `, [localCarrossel]);
    const textos = new Map(rows.map(({ midia_id, texto_alternativo }) => [midia_id, texto_alternativo]));
    await client.query(`
      INSERT INTO public.midia_uso (midia_id, local, ordem, texto_alternativo)
      SELECT midia_id, $1, ordem, texto_alternativo
      FROM unnest($2::integer[], $3::text[]) WITH ORDINALITY AS novos(midia_id, texto_alternativo, ordem)
    `, [localCarrossel, ids, ids.map(id => textos.get(id) ?? "")]);
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
