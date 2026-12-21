-- Preserva a ordem da galeria original. Os arquivos iniciais estão em public/img.
WITH iniciais (ordem, arquivo, descricao) AS (
  VALUES
    (1, 'fachada-nova.jpeg', 'Fachada da padaria'),
    (2, '2piso.jpeg', 'Segundo piso da padaria'),
    (3, 'balcao.jpeg', 'Balcão da padaria'),
    (4, 'interno.jpeg', 'Ambiente interno da padaria'),
    (5, 'interno2.jpeg', 'Ambiente interno da padaria'),
    (6, 'interno3.jpeg', 'Ambiente interno da padaria'),
    (7, 'interno4.jpeg', 'Ambiente interno da padaria'),
    (8, 'interno5.jpeg', 'Ambiente interno da padaria'),
    (9, 'entrada.jpeg', 'Entrada da padaria')
), arquivos AS (
  INSERT INTO public.midia (chave_s3, tipo_mime)
  SELECT 'local/ambiente/' || arquivo, 'image/jpeg'
  FROM iniciais
  WHERE NOT EXISTS (SELECT 1 FROM public.midia_uso WHERE local = 'sobre-nos.ambiente')
  ON CONFLICT (chave_s3) DO UPDATE SET chave_s3 = EXCLUDED.chave_s3
  RETURNING id, chave_s3
)
INSERT INTO public.midia_uso (midia_id, local, ordem, texto_alternativo)
SELECT arquivos.id, 'sobre-nos.ambiente', iniciais.ordem, iniciais.descricao
FROM arquivos JOIN iniciais ON arquivos.chave_s3 = 'local/ambiente/' || iniciais.arquivo;

-- A ordem já é positiva e única por local.
ALTER TABLE public.midia_uso ADD CONSTRAINT ambiente_ate_20_imagens
  CHECK (local <> 'sobre-nos.ambiente' OR ordem <= 20);
