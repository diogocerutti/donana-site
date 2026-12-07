import { requirePanelUser } from "@/lib/authorization";
import styles from "./sobre-nos.module.css";

export default async function Sobre() {
  // await requirePanelUser();
  return <div className={styles.page}>Sobre Nós</div>;
}
