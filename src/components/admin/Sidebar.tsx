"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/editor", label: "Editor por seções" },
  { href: "/admin/servicos", label: "Serviços" },
  { href: "/admin/planos", label: "Planos" },
  { href: "/admin/galeria", label: "Galeria" },
  { href: "/admin/conteudo", label: "Conteúdo" },
  { href: "/admin/avaliacoes", label: "Avaliações" },
  { href: "/admin/configuracoes", label: "Configurações" },
  { href: "/admin/historico", label: "Publicação e histórico" },
];

export function Sidebar({ brand, footer }: { brand: React.ReactNode; footer: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <aside className={`sidebar ${open ? "is-open" : ""}`}>
      <div className="sidebar__top">
        <Link href="/admin" className="sidebar__brand">
          {brand}
        </Link>
        <button
          type="button"
          className="sidebar__toggle"
          aria-expanded={open}
          aria-controls="admin-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Fechar" : "Menu"}
        </button>
      </div>
      <nav id="admin-nav" aria-label="Painel">
        <ul>
          {LINKS.map((l) => {
            const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={active ? "is-active" : ""}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="sidebar__footer">{footer}</div>
      </nav>
    </aside>
  );
}
