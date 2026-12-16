import styles from "./menu.module.css";
import Image from "next/image";
import { buscarCardapios } from "@/lib/cardapios";
import {
  GlobalTitle,
  GlobalSubtitle,
} from "@/app/(publico)/_components/text/text";

import { playfair } from "@/fonts/fonts";

export default async function Menu() {
  const cardapios = await buscarCardapios({ somenteAtivos: true });
  return (
    <div id="menu" className={styles.menu}>
      <div className={styles.text}>
        <GlobalTitle title="Menu" />
        <GlobalSubtitle subtitle="Explore nossa linha completa de produtos, feitos diariamente com os melhores ingredientes." />
      </div>
      <div className={styles.menuBox}>
        {cardapios.map(({ id, nome, imagem, arquivo }) => {
          const conteudo = (
            <div className={`${styles.imageBox} ${imagem ? "" : styles.imageBlank}`}>
              {imagem && <Image src={imagem.src} alt="" fill unoptimized className={styles.image} />}
              <p className={`${styles.imageName} ${playfair.className}`}>{nome}</p>
            </div>
          );
          return arquivo ? (
            <a key={id} href={arquivo.src} target="_blank" rel="noopener noreferrer" className={styles.menuItem}>
              {conteudo}
            </a>
          ) : <div key={id} className={styles.menuItem}>{conteudo}</div>;
        })}
      </div>
    </div>
  );
}
