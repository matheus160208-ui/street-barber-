"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ClipperArt } from "./ClipperArt";

export const INTRO_KEY = "street-intro-seen";
const FULL_MS = 4600;
const REDUCED_MS = 1400;

/**
 * Abertura cinematográfica (≈4,6 s). O overlay é renderizado no servidor e um
 * script inline marca `data-intro-seen` antes da pintura quando já foi vista na
 * sessão. Sem JavaScript, a animação CSS se encerra sozinha.
 */
export function Intro({ logo }: { logo: React.ReactNode }) {
  const [state, setState] = useState<"playing" | "leaving" | "done">("playing");
  const timer = useRef<number | undefined>(undefined);
  const skipRef = useRef<HTMLButtonElement>(null);

  const finish = useCallback(() => {
    window.clearTimeout(timer.current);
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
    document.documentElement.removeAttribute("data-intro-playing");
    setState("leaving");
    window.setTimeout(() => setState("done"), 450);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    // Já vista nesta sessão: o CSS (html[data-intro-seen]) mantém o overlay oculto.
    if (root.hasAttribute("data-intro-seen")) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.setAttribute("data-intro-playing", "");
    skipRef.current?.focus({ preventScroll: true });
    timer.current = window.setTimeout(finish, reduced ? REDUCED_MS : FULL_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("keydown", onKey);
      root.removeAttribute("data-intro-playing");
    };
  }, [finish]);

  if (state === "done") return null;

  return (
    <div className={`intro ${state === "leaving" ? "intro--leaving" : ""}`} aria-label="Abertura">
      <div className="intro__ambient" />
      <div className="intro__streak" />
      <div className="intro__clipper">
        <ClipperArt id="intro" className="intro__clipper-art" />
      </div>
      <div className="intro__logo">{logo}</div>
      <div className="intro__grain" />
      <button ref={skipRef} type="button" className="intro__skip" onClick={finish}>
        Pular abertura
      </button>
    </div>
  );
}

/** Executado antes da pintura: evita piscar a abertura em visitas repetidas. */
export const introBootScript = `try{if(sessionStorage.getItem('${INTRO_KEY}'))document.documentElement.setAttribute('data-intro-seen','')}catch(e){}`;
