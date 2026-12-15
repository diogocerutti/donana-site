"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { GlobalArrowLeft, GlobalArrowRight } from "@/components/svg/svg";
import { playfair } from "@/fonts/fonts";

import styles from "./carousel.module.css";

export default function Carousel({ titulo, imagens }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const quantidade = imagens.length;
  const indiceAtivo = currentIndex % Math.max(1, quantidade);

  useEffect(() => {
    if (quantidade <= 1) return;

    const timeoutId = setTimeout(() => {
      setCurrentIndex((current) => (current + 1) % quantidade);
    }, 8000);

    return () => clearTimeout(timeoutId);
  }, [currentIndex, quantidade]);

  const changeImage = (direction) => {
    setCurrentIndex(
      (current) => (current + direction + quantidade) % quantidade,
    );
  };

  return (
    <section className={styles.carousel}>
      {imagens.map((image, index) => (
        <Image
          key={image.id}
          src={image.src}
          alt={image.alt}
          aria-hidden={index !== indiceAtivo}
          fill
          unoptimized
          loading={index === 0 ? "eager" : "lazy"}
          className={`${styles.carouselImg} ${
            index === indiceAtivo ? styles.active : ""
          }`}
        />
      ))}
      <p className={`${styles.caption} ${playfair.className}`}>
        {titulo}
      </p>
      {quantidade > 1 && (
        <>
          <button
            type="button"
            className={`${styles.arrowButton} ${styles.previous}`}
            onClick={() => changeImage(-1)}
            aria-label="Imagem anterior"
          >
            <GlobalArrowLeft />
          </button>
          <button
            type="button"
            className={`${styles.arrowButton} ${styles.next}`}
            onClick={() => changeImage(1)}
            aria-label="Próxima imagem"
          >
            <GlobalArrowRight />
          </button>
        </>
      )}
    </section>
  );
}
