WITH iniciais (ordem, nome, imagem, arquivo, tipo_imagem, largura, altura) AS (
  VALUES
    (1, 'Tortas', 'menu/inicial/torta.png', 'files/cardapios/inicial/tortas.pdf', 'image/png', 1024, 899),
    (2, 'Salgados', 'menu/inicial/salgados.jpeg', NULL, 'image/jpeg', 1035, 866),
    (3, 'Pizzas', 'menu/inicial/pizzas.jpeg', NULL, 'image/jpeg', 1080, 1169),
    (4, 'Doces', 'menu/inicial/docinhos.jpeg', NULL, 'image/jpeg', 1080, 1284),
    (5, 'Buffet', 'menu/inicial/buffet.png', 'files/cardapios/inicial/buffet.pdf', 'image/png', 940, 1674)
), faltantes AS (
  SELECT * FROM iniciais
  WHERE NOT EXISTS (
    SELECT 1 FROM public.cardapios WHERE lower(btrim(cardapios.nome)) = lower(iniciais.nome)
  )
), midias AS (
  INSERT INTO public.midia (chave_s3, tipo_mime, largura, altura)
  SELECT imagem, tipo_imagem, largura, altura FROM faltantes
  UNION ALL
  SELECT arquivo, 'application/pdf', NULL, NULL FROM faltantes WHERE arquivo IS NOT NULL
  ON CONFLICT (chave_s3) DO UPDATE SET chave_s3 = EXCLUDED.chave_s3
  RETURNING id, chave_s3
)
INSERT INTO public.cardapios (nome, imagem, arquivo)
SELECT faltantes.nome, imagens.id, arquivos.id
FROM faltantes
JOIN midias AS imagens ON imagens.chave_s3 = faltantes.imagem
LEFT JOIN midias AS arquivos ON arquivos.chave_s3 = faltantes.arquivo
ORDER BY faltantes.ordem;
