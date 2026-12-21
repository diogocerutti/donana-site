import "server-only";

export function apresentarMidia({ id, chave_s3, texto_alternativo = "" }) {
  const local = /^local\/ambiente\/([a-z0-9-]+\.jpeg)$/.exec(chave_s3);
  if (local) return { id, src: `/img/${local[1]}`, alt: texto_alternativo };

  const base = process.env.MEDIA_BASE_URL || "https://d7jodb71t7131.cloudfront.net";
  const caminho = chave_s3.split("/").map(encodeURIComponent).join("/");
  return { id, src: `${base.replace(/\/+$/, "")}/${caminho}`, alt: texto_alternativo };
}
