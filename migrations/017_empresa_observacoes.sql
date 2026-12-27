ALTER TABLE public.empresa ADD COLUMN IF NOT EXISTS observacoes text;

UPDATE public.empresa SET observacoes = '' WHERE observacoes IS NULL;

ALTER TABLE public.empresa
  ALTER COLUMN observacoes SET DEFAULT '',
  ALTER COLUMN observacoes SET NOT NULL,
  ADD CONSTRAINT empresa_observacoes_tamanho CHECK (char_length(observacoes) <= 100);
