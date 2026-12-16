import { GetObjectCommand, HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { authorizeMutation } from "@/lib/session";
import { bucket, cacheMidia, registrarMidia, s3 } from "@/lib/upload-midia";
import { tamanhoMaximoPdf, tipoPdf } from "@/lib/validacao-cardapios";
import { erroCardapio } from "../respostas";

export const runtime = "nodejs";

async function lerDescritor(request) {
  const entrada = await request.json().catch(() => null);
  if (!entrada) return null;
  const { tamanho, hash } = entrada;
  if (!Number.isInteger(tamanho) || tamanho < 16 || tamanho > tamanhoMaximoPdf ||
      typeof hash !== "string" || !/^[a-f0-9]{64}$/.test(hash)) return null;
  return {
    tamanho,
    chave: `files/cardapios/${hash}.pdf`,
    checksum: Buffer.from(hash, "hex").toString("base64"),
  };
}

async function lerTrechoPdf(chave, range) {
  const { Body } = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: chave, Range: range }), {
    abortSignal: AbortSignal.timeout(10000),
  });
  return Buffer.from(await Body.transformToByteArray()).toString("latin1");
}

export async function POST(request) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;

    const pdf = await lerDescritor(request);
    if (!pdf) return erroCardapio("Selecione um PDF válido de até 20 MiB.", 422);

    const url = await getSignedUrl(s3, new PutObjectCommand({
      Bucket: bucket,
      Key: pdf.chave,
      ContentLength: pdf.tamanho,
      ContentType: tipoPdf,
      CacheControl: cacheMidia,
      ChecksumSHA256: pdf.checksum,
      IfNoneMatch: "*",
    }), {
      expiresIn: 300,
      signableHeaders: new Set(["content-type", "content-length", "cache-control", "if-none-match"]),
      unhoistableHeaders: new Set(["x-amz-checksum-sha256"]),
    });
    return Response.json({ url, headers: {
      "Content-Type": tipoPdf,
      "Cache-Control": cacheMidia,
      "If-None-Match": "*",
      "x-amz-checksum-sha256": pdf.checksum,
    } }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Falha ao autorizar o upload do PDF:", error.name);
    return erroCardapio("Não foi possível autorizar o envio do PDF.", 503);
  }
}

export async function PUT(request) {
  try {
    const { response } = await authorizeMutation(request);
    if (response) return response;

    const pdf = await lerDescritor(request);
    if (!pdf) return erroCardapio("Selecione um PDF válido de até 20 MiB.", 422);

    const objeto = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: pdf.chave, ChecksumMode: "ENABLED" }), {
      abortSignal: AbortSignal.timeout(10000),
    });
    if (objeto.ContentLength !== pdf.tamanho || objeto.ContentType !== tipoPdf || objeto.ChecksumSHA256 !== pdf.checksum) {
      return erroCardapio("O PDF recebido não corresponde ao arquivo selecionado.", 422);
    }
    const [inicio, fim] = await Promise.all([
      lerTrechoPdf(pdf.chave, "bytes=0-15"),
      lerTrechoPdf(pdf.chave, "bytes=-2048"),
    ]);
    if (!/^%PDF-\d\.\d[\r\n]/.test(inicio) || !/%%EOF[\x00\t\n\f\r ]*$/.test(fim)) {
      return erroCardapio("O arquivo enviado não é um PDF válido.", 422);
    }

    const arquivo = await registrarMidia(pdf.chave, tipoPdf);
    return Response.json({ arquivo }, { status: 201 });
  } catch (error) {
    if (error.$metadata?.httpStatusCode === 404) return erroCardapio("O PDF ainda não foi recebido. Tente novamente.", 422);
    console.error("Falha ao confirmar o upload do PDF:", error.name);
    return erroCardapio("Não foi possível verificar o PDF enviado.", 503);
  }
}
