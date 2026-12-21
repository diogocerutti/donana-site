ALTER TABLE public.marca ADD COLUMN sobre text;

-- Preenche o registro existente com a descrição atual da página Sobre Nós.
UPDATE public.marca
SET sobre = 'Somos uma empresa que visa o melhor para o cliente, com qualidade no serviço e atendimento. Deixando seus eventos mais deliciosos com nossos produtos.'
WHERE sobre IS NULL;

ALTER TABLE public.marca ALTER COLUMN sobre SET NOT NULL;
