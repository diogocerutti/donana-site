"use client";

import { Menu, X } from "lucide-react";
import styles from "./adminHeader.module.css";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function AdminHeader({ sidebarOpen, onToggleSidebar, user }) {
  const [saindo, setSaindo] = useState(false);
  const [erro, setErro] = useState("");
  async function sair() {
    setSaindo(true);
    setErro("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error("Logout failed");
      window.location.replace("/admin/login");
    } catch {
      setErro("Não foi possível sair. Tente novamente.");
      setSaindo(false);
    }
  }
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

      <div className={styles.profile}>
        <div className={styles.identity}>
          <span>{user.name}</span> <span className={styles.role}>{user.role === "administrador" ? "Administrador" : "Operador"}</span>
        </div>
        <button type="button" onClick={sair} disabled={saindo}>
          {saindo ? "Saindo..." : "Sair"}
        </button>
        {erro && <span className={styles.profileError} role="alert">{erro}</span>}
      </div>
    </header>
  );
}
