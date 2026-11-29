"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { LayoutDashboard, Package, Users, Settings } from "lucide-react";

import styles from "./admSidebar.module.css";

const menuItems = [
  {
    label: "Dados da empresa",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Página Principal",
    href: "/admin/products",
    icon: Package,
  },
  {
    label: "Menu",
    href: "/admin/users",
    icon: Users,
  },
  {
    label: "Página Sobre Nós",
    href: "/admin/settings",
    icon: Settings,
  },
  {
    label: "Página de Contato",
    href: "/admin/settings",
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
