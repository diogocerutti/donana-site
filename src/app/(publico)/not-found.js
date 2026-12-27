import Link from "next/link";
import { GlobalTitle } from "./_components/text/text";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.notFound}>
      <GlobalTitle title="Página não encontrada" />
      <Link href="/" className={styles.homeButton}>
        Voltar para a página principal
      </Link>
    </div>
  );
}
