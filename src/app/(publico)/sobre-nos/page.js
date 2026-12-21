import { playfair } from "@/fonts/fonts";
import { getSobreNos } from "@/lib/sobre-nos";
import { GlobalTitle, GlobalSubtitle } from "@/app/(publico)/_components/text/text";
import GaleriaAmbiente from "./galeria-ambiente";
import styles from "./sobre-nos.module.css";

export default async function SobreNos() {
  const { sobre, imagens } = await getSobreNos();

  return (
    <div className={styles.about}>
      <div className={styles.text}>
        <GlobalTitle title="Sobre Nós" />
        <GlobalSubtitle subtitle={sobre} />
        {imagens.length > 0 && (
          <div className={`${styles.description} ${playfair.className}`}>
            <p className={styles.descTitle}>Nosso Ambiente</p>
            <p className={styles.descSubtitle}>Momentos Don&apos;Ana</p>
          </div>
        )}
      </div>
      {imagens.length > 0 && <GaleriaAmbiente imagens={imagens} />}
    </div>
  );
}
