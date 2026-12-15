import { createHash } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { db } from "@/lib/db";
import { apresentarMidia } from "@/lib/midia";
import { authorizeMutation } from "@/lib/session";
import { tamanhoMaximoImagem, tiposImagem } from "@/lib/validacao-principal";

export const runtime = "nodejs";

const s3 = new S3Client({
  region: process.env.S3_REGION || "us-east-2",
  profile: process.env.AWS_PROFILE || (process.env.NODE_ENV === "development" ? "donana-dev" : undefined),
});
const bucket = process.env.S3_BUCKET || "donana-imagens-dev";

async function lerImagem(body) {
  if (!body) return Buffer.alloc(0);
  const reader = body.getReader();
  const partes = [];
  let tamanho = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(partes, tamanho);
      tamanho += value.byteLength;
      if (tamanho > tamanhoMaximoImagem) {
        await reader.cancel();
        return null;
      }
      partes.push(value);
    }
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;

    if (!tiposImagem.includes(request.headers.get("content-type"))) {
      return Response.json({ mensagem: "Envie uma imagem JPEG, PNG ou WebP." }, { status: 415 });
    }

    const arquivo = await lerImagem(request.body);
    if (!arquivo) {
      return Response.json({ mensagem: "A imagem deve ter até 4 MiB." }, { status: 413 });
    }

    let imagem;
    try {
      const entrada = sharp(arquivo, { limitInputPixels: 40_000_000 });
      const { format } = await entrada.metadata();
      if (!tiposImagem.includes(`image/${format}`)) throw new Error("Formato inválido.");
      imagem = await entrada.rotate()
        .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      return Response.json({ mensagem: "O arquivo não é uma imagem válida para o carrossel." }, { status: 422 });
    }

    const chave = `carrossel/${createHash("sha256").update(imagem.data).digest("hex")}.webp`;
    try {
      await s3.send(new PutObjectCommand({
        Bucket: bucket,
        Key: chave,
        Body: imagem.data,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
        IfNoneMatch: "*",
      }), { abortSignal: AbortSignal.timeout(15000) });
    } catch (error) {
      if (error.name !== "PreconditionFailed") throw error;
    }

    const { rows: [midia] } = await db.query(`
      INSERT INTO public.midia (chave_s3, tipo_mime, largura, altura)
      VALUES ($1, 'image/webp', $2, $3)
      ON CONFLICT (chave_s3) DO UPDATE SET chave_s3 = EXCLUDED.chave_s3
      RETURNING id, chave_s3
    `, [chave, imagem.info.width, imagem.info.height]);
    return Response.json({ imagem: apresentarMidia(midia) }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Falha no upload do carrossel:", error.name);
    return Response.json({ mensagem: "Não foi possível enviar a imagem. Tente novamente." }, { status: 503 });
  }
}
