CREATE TABLE public.marca (
  id smallint PRIMARY KEY DEFAULT 1,
  titulo text NOT NULL,
  missao text NOT NULL,
  "visão" text NOT NULL,
  valores text NOT NULL,
  CONSTRAINT marca_registro_unico CHECK (id = 1)
);

INSERT INTO public.marca (titulo, missao, "visão", valores)
VALUES (
  'Tradição e Qualidade desde 1991',
  'Promover o bem-estar por meio de um atendimento de excelência, um ambiente acolhedor com produtos de qualidade que tornam o dia a dia das pessoas mais leve e saboroso.',
  'Ser referência em qualidade de produtos e atendimento ao cliente na cidade de Chapecó e Região.',
  $$Qualidade nos produtos;
Excelência no atendimento;
Respeito;
Ética;
Higiene;
Acolhimento;$$
);
