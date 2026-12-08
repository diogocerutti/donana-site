CREATE TABLE public.empresa (
  id smallint PRIMARY KEY DEFAULT 1,
  endereco text NOT NULL,
  telefone text NOT NULL,
  celular text,
  email text NOT NULL,
  horario_abertura time without time zone NOT NULL,
  horario_fechamento time without time zone NOT NULL,
  link_whatsapp text,
  link_instagram text,
  link_facebook text,
  CONSTRAINT empresa_registro_unico CHECK (id = 1)
);
