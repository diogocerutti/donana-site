import { requirePanelUser } from "@/lib/authorization";
import styles from "./contato.module.css";

export default async function Contato() {
  // await requirePanelUser();
  return <div className={styles.page}>Contato</div>;
}
