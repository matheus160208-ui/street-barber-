"use client";

import { useEffect } from "react";

/**
 * Controlador único de movimento (leve):
 *  - [data-reveal]  → recebe .is-in ao entrar na tela (uma vez)
 *  - [data-scrub]   → recebe --p (0..1) conforme a rolagem pela seção fixada;
 *                     se contiver [data-scrub-track], recebe --shift (px) para a
 *                     transição horizontal.
 * Desligado para prefers-reduced-motion (o CSS mostra tudo estático).
 */
export function MotionController() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reveals = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];

    if (reduced.matches || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-in"));
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );
    if (!reduced.matches) reveals.forEach((el) => io.observe(el));

    const scrubs = [...document.querySelectorAll<HTMLElement>("[data-scrub]")];
    const visible = new Set<HTMLElement>();
    const vio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target as HTMLElement);
        else visible.delete(e.target as HTMLElement);
      }
      schedule();
    });
    scrubs.forEach((el) => vio.observe(el));

    const measure = () => {
      for (const el of scrubs) {
        const track = el.querySelector<HTMLElement>("[data-scrub-track]");
        if (track) {
          const shift = Math.max(0, track.scrollWidth - track.clientWidth);
          el.style.setProperty("--shift", `${shift}px`);
        }
      }
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const el of visible) {
        const r = el.getBoundingClientRect();
        const total = r.height - vh;
        const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        el.style.setProperty("--p", p.toFixed(4));
        if (touchTilt) tiltByPosition(el);
      }
    };
    // Celular (sem mouse): os cartões 3D inclinam conforme passam pela tela.
    const touchTilt = !reduced.matches && window.matchMedia("(hover: none)").matches;
    const tiltByPosition = (el: HTMLElement) => {
      const vw = window.innerWidth;
      for (const card of el.querySelectorAll<HTMLElement>(".tilt")) {
        const r = card.getBoundingClientRect();
        if (r.right < 0 || r.left > vw) continue;
        const d = Math.max(-1, Math.min(1, (r.left + r.width / 2 - vw / 2) / (vw / 2)));
        card.style.setProperty("--ry", `${(-d * 18).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${(4 * (1 - Math.abs(d))).toFixed(2)}deg`);
        card.style.setProperty("--mx", `${(50 - d * 45).toFixed(1)}%`);
      }
    };
    function schedule() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    scrubs.forEach((el) => ro.observe(el));

    return () => {
      io.disconnect();
      vio.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return null;
}
