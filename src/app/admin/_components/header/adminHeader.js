"use client";

import { Menu, X } from "lucide-react";
import styles from "./adminHeader.module.css";

export default function AdminHeader({ sidebarOpen, onToggleSidebar }) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={sidebarOpen}
          aria-controls="admin-sidebar"
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>

        <h1>Painel Administrativo</h1>
      </div>

      <div className={styles.profile}>Administrador</div>
    </header>
  );
}
