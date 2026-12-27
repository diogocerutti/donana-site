import styles from "./info.module.css";

import {
  ClockIcon,
  LocationIcon,
  MailIcon,
  PhoneIcon,
} from "@/components/svg/svg.js";
import { WhatsAppLink } from "@/components/whatsapp/whatsapp";
import { MdWhatsapp } from "react-icons/md";
import { playfair } from "@/fonts/fonts";

export function Info({ empresa }) {
  const telefone = empresa.telefone.replace(/\D/g, "").replace(/^55(?=\d{10}$)/, "");

  return (
    <div className={styles.info}>
      <h2 className={`${styles.title} ${playfair.className}`}>Informações</h2>
      <div className={styles.infoItem}>
        <div className={styles.icon}>
          <ClockIcon />
        </div>
        <div className={styles.infoData}>
          <p className={styles.itemTitle}>Horário de Atendimento</p>
          <p className={styles.itemSubtitle}>
            Das {empresa.horarioAb}h às {empresa.horarioFe}h
          </p>
          {empresa.observacoes && (
            <p className={`${styles.itemSubtitle} ${styles.observacoes}`}>
              <strong>OBS:</strong> {empresa.observacoes}
            </p>
          )}
        </div>
      </div>
      <div className={styles.infoItem}>
        <div className={styles.icon}>
          <LocationIcon />
        </div>
        <div className={styles.infoData}>
          <p className={styles.itemTitle}>Endereço</p>
          <p className={styles.itemSubtitle}>{empresa.endereco}</p>
        </div>
      </div>
      <div className={styles.infoItem}>
        <div className={styles.icon}>
          <MailIcon />
        </div>
        <div className={styles.infoData}>
          <p className={styles.itemTitle}>E-mail</p>
          {empresa.email ? (
            <a href={`mailto:${empresa.email}`} className={styles.itemSubtitle}>
              {empresa.email}
            </a>
          ) : (
            <span className={`${styles.itemSubtitle} ${styles.emailVazio}`} aria-hidden="true" />
          )}
        </div>
      </div>
      <div className={styles.infoItem}>
        <div className={styles.icon}>
          <PhoneIcon />
        </div>
        <div className={styles.infoData}>
          <p className={styles.itemTitle}>Telefone</p>
          <a
            className={styles.itemSubtitle}
            href={`tel:+55${telefone}`}
          >
            {empresa.telefone}
          </a>
          <WhatsAppLink link={empresa.linkWhatsapp}>
            <p className={`${styles.itemSubtitle} ${styles.whatsapp}`}>
              <MdWhatsapp color="#1ca017" /> {empresa.celular}
            </p>
          </WhatsAppLink>
        </div>
      </div>
    </div>
  );
}
