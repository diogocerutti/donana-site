"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Star, Settings, Home, ForkKnife, Contact } from "lucide-react";

import styles from "./admSidebar.module.css";

const menuItems = [
  {
    label: "Página Principal",
    href: "/admin/principal",
    icon: Home,
  },
  {
    label: "Cardápios",
    href: "/admin/cardapios",
    icon: ForkKnife,
  },
  {
    label: "Página Sobre Nós",
    href: "/admin/sobre-nos",
    icon: Star,
  },
  {
    label: "Página de Contato",
    href: "/admin/contato",
    icon: Contact,
  },
  {
    label: "Dados da Empresa",
    href: "/admin/dados",
    icon: Settings,
  },
];

export default function AdminSidebar({ isOpen, onClose }) {
  const pathname = usePathname();

  return (
    <aside
      id="admin-sidebar"
      className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}
    >
      <nav aria-label="Menu administrativo">
        <ul className={styles.menu}>
          {menuItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href + "/"));

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive ? "page" : undefined}
                  className={`${styles.link} ${isActive ? styles.active : ""}`}
                >
                  <Icon size={20} />

                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
