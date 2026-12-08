import styles from "./location.module.css";
import { getEmpresaPublica } from "@/lib/empresa";

import {
  GlobalTitle,
  GlobalSubtitle,
} from "@/app/(publico)/_components/text/text";

export default async function Location() {
  const { linkGoogleMaps } = await getEmpresaPublica();

  return (
    <div className={styles.location}>
      <div className={styles.text}>
        <GlobalTitle title="Conheça a Don'Ana" />
        <GlobalSubtitle subtitle="Estamos localizados na área central da cidade." />
      </div>
      <iframe
        src={linkGoogleMaps}
        title="Localização"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={styles.map}
      />
    </div>
  );
}
