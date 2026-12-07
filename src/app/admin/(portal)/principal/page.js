import { requirePanelUser } from "@/lib/authorization";
import styles from "./principal.module.css";

export default async function Principal() {
  // await requirePanelUser();
  return <div className={styles.page}>Principal</div>;
}
