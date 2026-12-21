"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { RiZoomInFill } from "react-icons/ri";
import { IoMdClose } from "react-icons/io";
import { GlobalArrowLeft, GlobalArrowRight } from "@/components/svg/svg";
import styles from "./sobre-nos.module.css";

export default function GaleriaAmbiente({ imagens }) {
  const dialogo = useRef(null);
  const [indice, setIndice] = useState(0);
  const atual = indice % imagens.length;

  function mudarFoto(direcao) {
    setIndice(anterior => (anterior + direcao + imagens.length) % imagens.length);
  }

  return (
    <>
      <div className={styles.aboutBox}>
        {imagens.map(({ id, src, alt }, i) => (
          <button
            key={id}
            type="button"
            className={styles.zoomButton}
            aria-label={`Ampliar foto ${i + 1} do ambiente`}
            onClick={() => {
              setIndice(i);
              dialogo.current.showModal();
            }}
          >
            <div className={styles.imageBox}>
              <Image src={src} alt={alt || `Foto do ambiente ${i + 1}`} fill unoptimized className={styles.image} />
              <RiZoomInFill className={styles.zoomIcon} aria-hidden="true" />
            </div>
          </button>
        ))}
      </div>
      <dialog
        ref={dialogo}
        className={styles.zoomBox}
        aria-label="Fotos do ambiente"
        onKeyDown={event => {
          if (event.key === "ArrowLeft") mudarFoto(-1);
          if (event.key === "ArrowRight") mudarFoto(1);
        }}
      >
        <button type="button" className={styles.closeButton} aria-label="Fechar" onClick={() => dialogo.current.close()}>
          <IoMdClose size={40} />
        </button>
        {imagens.length > 1 && (
          <>
            <button type="button" className={`${styles.arrowButton} ${styles.previous}`} aria-label="Imagem anterior" onClick={() => mudarFoto(-1)}>
              <GlobalArrowLeft />
            </button>
            <button type="button" className={`${styles.arrowButton} ${styles.next}`} aria-label="Próxima imagem" onClick={() => mudarFoto(1)}>
              <GlobalArrowRight />
            </button>
          </>
        )}
        <div className={styles.zoomImages}>
          {imagens.map(({ id, src, alt }, i) => (
            <Image
              key={id}
              src={src}
              alt={alt || `Foto do ambiente ${i + 1}`}
              fill
              unoptimized
              aria-hidden={i !== atual}
              className={`${styles.imageZoom} ${i === atual ? styles.active : ""}`}
            />
          ))}
        </div>
      </dialog>
    </>
  );
}
