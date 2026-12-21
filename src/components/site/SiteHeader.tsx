"use client";

import { useEffect, useRef, useState } from "react";

export type NavItem = { id: string; label: string };

type Props = {
  logo: React.ReactNode;
  nav: NavItem[];
  bookingUrl: string;
  whatsappUrl: string;
  instagramUrl: string;
  instagramHandle: string;
};

export function SiteHeader({ logo, nav, bookingUrl, whatsappUrl, instagramUrl, instagramHandle }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>(nav[0]?.id ?? "");
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Barra de progresso de leitura (sem re-render a cada frame).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      barRef.current?.style.setProperty("--progress", String(p));
      setScrolled(window.scrollY > 40);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Seção ativa.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const item of nav) {
      const el = document.getElementById(item.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [nav]);

  // Menu em tela cheia: trava rolagem, Esc fecha, foco preso.
  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("menu-open");
    const first = panelRef.current?.querySelector<HTMLElement>("a,button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll<HTMLElement>("a,button")];
        const firstEl = items[0];
        const lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activeIndex = Math.max(0, nav.findIndex((n) => n.id === active));

  return (
    <>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <a href="#inicio" className="site-header__logo" aria-label="Início">
          {logo}
        </a>
        <div className="site-header__actions">
          <span className="site-header__section" aria-hidden="true">
            <b>{String(activeIndex + 1).padStart(2, "0")}</b> / {String(nav.length).padStart(2, "0")}{" "}
            <span>{nav[activeIndex]?.label}</span>
          </span>
          <a className="btn btn--small btn--primary site-header__book" href={bookingUrl} target="_blank" rel="noopener noreferrer">
            Agendar
          </a>
          <button
            ref={toggleRef}
            type="button"
            className={`menu-toggle ${open ? "is-open" : ""}`}
            aria-expanded={open}
            aria-controls="menu-panel"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="menu-toggle__label">{open ? "Fechar" : "Menu"}</span>
            <span className="menu-toggle__icon" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
        <div ref={barRef} className="site-header__progress" aria-hidden="true" />
      </header>

      <div
        id="menu-panel"
        ref={panelRef}
        className={`menu-panel ${open ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
      >
        <nav aria-label="Seções do site">
          <ol className="menu-panel__list">
            {nav.map((item, i) => (
              <li key={item.id} style={{ "--i": i } as React.CSSProperties}>
                <a
                  href={`#${item.id}`}
                  className={item.id === active ? "is-active" : ""}
                  aria-current={item.id === active ? "location" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu-panel__aside">
          <p className="menu-panel__progress">
            Você está em <b>{nav[activeIndex]?.label}</b> — seção {activeIndex + 1} de {nav.length}
          </p>
          <a className="btn btn--primary" href={bookingUrl} target="_blank" rel="noopener noreferrer">
            Agendar horário
          </a>
          <a className="btn btn--ghost" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a className="menu-panel__ig" href={instagramUrl} target="_blank" rel="noopener noreferrer">
            @{instagramHandle}
          </a>
        </div>
      </div>
    </>
  );
}
