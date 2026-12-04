import styles from "./text.module.css";

export function AdminTitle({ title }) {
  return <h1 className={styles.adminTitle}>{title}</h1>;
}

export function AdminSubtitle({ subtitle }) {
  return <p className={styles.adminSubtitle}>{subtitle}</p>;
}
