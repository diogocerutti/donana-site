WITH iniciais (ordem, chave_s3, largura, altura) AS (
  VALUES
    (1, 'carrossel/inicial/entrada.jpeg', 1600, 1200),
    (2, 'carrossel/inicial/entradacx.jpeg', 1600, 1200),
    (3, 'carrossel/inicial/palhas.jpeg', 1600, 1200),
    (4, 'carrossel/inicial/balcoespas.jpeg', 1600, 1200),
    (5, 'carrossel/inicial/products.jpg', 4608, 3072)
), arquivos AS (
  INSERT INTO public.midia (chave_s3, tipo_mime, largura, altura)
  SELECT chave_s3, 'image/jpeg', largura, altura
  FROM iniciais
  WHERE NOT EXISTS (SELECT 1 FROM public.midia_uso WHERE local = 'inicio.carrossel')
  ON CONFLICT (chave_s3) DO UPDATE SET chave_s3 = EXCLUDED.chave_s3
  RETURNING id, chave_s3
)
INSERT INTO public.midia_uso (midia_id, local, ordem)
SELECT arquivos.id, 'inicio.carrossel', iniciais.ordem
FROM arquivos JOIN iniciais USING (chave_s3);
