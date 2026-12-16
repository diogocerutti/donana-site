import "server-only";

import { connection } from "next/server";
import { db } from "./db.js";
import { apresentarMidia } from "./midia.js";
import { tiposImagem } from "./validacao-midia.js";
import { tipoPdf } from "./validacao-cardapios.js";

function apresentarCardapio({ id, nome, ativo, imagem, arquivo, chave_imagem, chave_arquivo }) {
  return {
    id,
    nome,
    ativo,
    imagem: imagem === null ? null : apresentarMidia({ id: imagem, chave_s3: chave_imagem }),
    arquivo: arquivo === null ? null : apresentarMidia({ id: arquivo, chave_s3: chave_arquivo }),
  };
}

export async function buscarCardapios({ somenteAtivos = false } = {}) {
  await connection();
  const { rows } = await db.query(`
    SELECT c.id, c.nome, c.ativo, c.imagem, c.arquivo,
           i.chave_s3 AS chave_imagem, a.chave_s3 AS chave_arquivo
    FROM public.cardapios AS c
    LEFT JOIN public.midia AS i ON i.id = c.imagem
    LEFT JOIN public.midia AS a ON a.id = c.arquivo
    WHERE (NOT $1::boolean OR c.ativo)
    ORDER BY c.id
  `, [somenteAtivos]);
  return rows.map(apresentarCardapio);
}

export async function salvarCardapio(id, { nome, imagem, arquivo, ativo }) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const ids = [imagem, arquivo].filter(valor => valor !== null);
    const { rows: midias } = await client.query(`
      SELECT id, chave_s3, tipo_mime FROM public.midia WHERE id = ANY($1::integer[]) FOR KEY SHARE
    `, [ids]);
    const foto = midias.find(midia => midia.id === imagem);
    const pdf = midias.find(midia => midia.id === arquivo);
    if ((imagem !== null && !tiposImagem.includes(foto?.tipo_mime)) ||
        (arquivo !== null && pdf?.tipo_mime !== tipoPdf)) {
      await client.query("ROLLBACK");
      return { midiaInvalida: true };
    }

    const campos = [nome, imagem, arquivo, ativo];
    const { rows: [cardapio] } = id === null
      ? await client.query(`
          INSERT INTO public.cardapios (nome, imagem, arquivo, ativo) VALUES ($1, $2, $3, $4)
          RETURNING id, nome, imagem, arquivo, ativo
        `, campos)
      : await client.query(`
          UPDATE public.cardapios SET nome = $1, imagem = $2, arquivo = $3, ativo = $4 WHERE id = $5
          RETURNING id, nome, imagem, arquivo, ativo
        `, [...campos, id]);

    await client.query("COMMIT");
    if (!cardapio) return { cardapio: null };
    return { cardapio: apresentarCardapio({ ...cardapio, chave_imagem: foto?.chave_s3, chave_arquivo: pdf?.chave_s3 }) };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function excluirCardapio(id) {
  const { rowCount } = await db.query("DELETE FROM public.cardapios WHERE id = $1", [id]);
  return rowCount === 1;
}
