ALTER TABLE public.empresa
  ADD COLUMN IF NOT EXISTS email_destinatario text,
  ADD COLUMN IF NOT EXISTS link_google_maps text,
  ADD COLUMN IF NOT EXISTS visao text,
  ADD COLUMN IF NOT EXISTS missao text,
  ADD COLUMN IF NOT EXISTS valores text,
  ALTER COLUMN email DROP NOT NULL;
