"use client";

import styles from "./footer.module.css";
import logo from "@/public/img/logo.png";
import Navigator from "@/app/(publico)/_components/navigator/navigator";
import { FaWhatsapp, FaFacebookF, FaInstagram } from "react-icons/fa";
import { WhatsAppLink } from "@/components/whatsapp/whatsapp";
import Link from "next/link";

import { playfair } from "@/fonts/fonts";

export default function Footer({ empresa }) {
  return (
    <div className={styles.footer}>
      <div className={styles.footerItem}>
        <img src={logo.src} className={styles.logo} />
        <p className={styles.description}>
          Qualidade no serviço e atendimento para deixar seus eventos deliciosos
          com nossos produtos.
        </p>
        <div className={styles.icons}>
          <WhatsAppLink link={empresa.linkWhatsapp}>
            <FaWhatsapp size={20} color="white" />{" "}
          </WhatsAppLink>
          <a
            href={empresa.linkFacebook}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaFacebookF size={20} color="white" />
          </a>
          <a
            href={empresa.linkInstagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaInstagram size={20} color="white" />
          </a>
        </div>
      </div>
      <div className={styles.footerItem}>
        <p className={`${styles.title} ${playfair.className}`}>Opções</p>
        <Navigator fontSize="14px" />
        <Link href="/admin/login">Área Restrita</Link>
      </div>
      <div className={styles.footerItem}>
        <p className={`${styles.title} ${playfair.className}`}>Contato</p>
        <div className={styles.contactInfo}>
          <p>📍</p>
          <p>{empresa.endereco}</p>
        </div>
        <div className={styles.contactInfo}>
          <p>📞</p>
          <WhatsAppLink link={empresa.linkWhatsapp}>
            <p>{empresa.celular}</p>
          </WhatsAppLink>
        </div>
        <div className={styles.contactInfo}>
          <p aria-hidden="true">✉️</p>
          <div className={styles.emailContato}>
            <div className={styles.emailValor}>
              {empresa.email && (
                <a href={`mailto:${empresa.email}`}>{empresa.email}</a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
