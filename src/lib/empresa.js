import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import data from "@/data/data.json";
import { db } from "./db";

const { contact } = data;
const dadosIniciais = {
  endereco: contact.address,
  telefone: contact.phone,
  celular: contact.cellphone,
  email: contact.email,
  horarioAb: contact.hourAB,
  horarioFe: contact.hourFE,
  observacoes: "",
  linkWhatsapp: `https://wa.me/55${contact.cellphone.replace(/\D/g, "")}`,
  linkInstagram: "https://www.instagram.com/padariadonana/",
  linkFacebook: "https://www.facebook.com/apadariadonana/?locale=pt_BR",
  linkGoogleMaps: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3551.9715772735503!2d-52.6108384!3d-27.094192099999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94e4b42788c35f97%3A0xb1c09609b19a2e68!2sPadaria%20Don'Ana!5e0!3m2!1spt-BR!2sbr!4v1790878786243!5m2!1spt-BR!2sbr",
};

const buscarEmpresa = cache(async () => {
  const { rows: [empresa] } = await db.query(`
    SELECT endereco, telefone, celular, email,
           left(horario_abertura::text, 5) AS "horarioAb",
           left(horario_fechamento::text, 5) AS "horarioFe",
           observacoes,
           link_whatsapp AS "linkWhatsapp", link_instagram AS "linkInstagram",
           link_facebook AS "linkFacebook", link_google_maps AS "linkGoogleMaps",
           email_destinatario AS "emailDestinatario"
    FROM public.empresa
    WHERE id = 1
  `);
  return empresa;
});

export async function getEmpresaPublica() {
  await connection();
  const empresa = await buscarEmpresa();
  if (!empresa) return dadosIniciais;

  return {
    endereco: empresa.endereco,
    telefone: empresa.telefone,
    celular: empresa.celular ?? dadosIniciais.celular,
    email: empresa.email?.trim() || "",
    horarioAb: empresa.horarioAb,
    horarioFe: empresa.horarioFe,
    observacoes: empresa.observacoes?.trim() || "",
    linkWhatsapp: empresa.linkWhatsapp ?? dadosIniciais.linkWhatsapp,
    linkInstagram: empresa.linkInstagram ?? dadosIniciais.linkInstagram,
    linkFacebook: empresa.linkFacebook ?? dadosIniciais.linkFacebook,
    linkGoogleMaps: empresa.linkGoogleMaps ?? dadosIniciais.linkGoogleMaps,
  };
}

export async function getEmailDestinatario() {
  const empresa = await buscarEmpresa();
  return empresa?.emailDestinatario?.trim() || process.env.CONTACT_TO_EMAIL?.trim() || "";
}

export async function salvarEmpresa(dados) {
  await db.query(`
    INSERT INTO public.empresa (
      id, endereco, telefone, celular, email, horario_abertura, horario_fechamento,
      link_whatsapp, link_instagram, link_facebook, link_google_maps, email_destinatario, observacoes
    ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    ON CONFLICT (id) DO UPDATE SET
      endereco = EXCLUDED.endereco,
      telefone = EXCLUDED.telefone,
      celular = EXCLUDED.celular,
      email = EXCLUDED.email,
      horario_abertura = EXCLUDED.horario_abertura,
      horario_fechamento = EXCLUDED.horario_fechamento,
      link_whatsapp = EXCLUDED.link_whatsapp,
      link_instagram = EXCLUDED.link_instagram,
      link_facebook = EXCLUDED.link_facebook,
      link_google_maps = EXCLUDED.link_google_maps,
      email_destinatario = EXCLUDED.email_destinatario,
      observacoes = EXCLUDED.observacoes
  `, [
    dados.endereco, dados.telefone, dados.celular, dados.email || null,
    dados.horarioAb, dados.horarioFe, dados.linkWhatsapp, dados.linkInstagram,
    dados.linkFacebook, dados.linkGoogleMaps, dados.emailDestinatario, dados.observacoes,
  ]);
}
