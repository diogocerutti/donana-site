import { requirePanelUser } from "@/lib/authorization";
import styles from "./menu.module.css";

export default async function Menu() {
  // await requirePanelUser();
  return <div className={styles.page}>Menu</div>;
}
