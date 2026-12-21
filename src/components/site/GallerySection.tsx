"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicGalleryCategory, PublicGalleryItem, Section } from "@/lib/site/schema";
import { MediaImage } from "./MediaImage";

type Props = {
  section: Section;
  categories: PublicGalleryCategory[];
  items: PublicGalleryItem[];
  instagramUrl: string;
  instagramHandle: string;
};

export function GallerySection({ section, categories, items, instagramUrl, instagramHandle }: Props) {
  const [filter, setFilter] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const usedCats = categories.filter((c) => items.some((i) => i.category_id === c.id));
  const shown = filter ? items.filter((i) => i.category_id === filter) : items;

  const close = useCallback(() => {
    dialogRef.current?.close();
    setOpen(null);
    lastFocus.current?.focus();
  }, []);
  const step = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)),
    [shown.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  if (!section.visible) return null;
  const current = open !== null ? shown[open] : null;

  return (
    <section id="galeria" className="gallery" aria-labelledby="galeria-titulo">
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            {section.eyebrow ? <p className="eyebrow" data-reveal>{section.eyebrow}</p> : null}
            <h2 id="galeria-titulo" className="display display--xl" data-reveal>
              {section.title}
            </h2>
          </div>
          {section.subtitle && (
            <p className="lead" data-reveal>
              {section.subtitle}
            </p>
          )}
        </div>

        {items.length === 0 ? (
          <div className="gallery__empty" data-reveal>
            <p>As fotos dos trabalhos estão no Instagram enquanto a galeria do site é montada.</p>
            <a className="btn btn--outline" href={instagramUrl} target="_blank" rel="noopener noreferrer">
              Ver @{instagramHandle}
            </a>
          </div>
        ) : (
          <>
            {usedCats.length > 1 && (
              <div className="chips" role="group" aria-label="Filtrar galeria">
                <button type="button" className="chip" aria-pressed={filter === null} onClick={() => setFilter(null)}>
                  Tudo
                </button>
                {usedCats.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="chip"
                    aria-pressed={filter === c.id}
                    onClick={() => setFilter(c.id)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
            <ul className="gallery__grid">
              {shown.map((item, i) => (
                <li key={item.id} className="gallery__item" style={{ "--i": i % 6 } as React.CSSProperties}>
                  <button
                    type="button"
                    className="gallery__btn"
                    onClick={(e) => {
                      lastFocus.current = e.currentTarget;
                      setOpen(i);
                      dialogRef.current?.showModal();
                    }}
                    aria-label={`Ampliar: ${item.alt}`}
                  >
                    <MediaImage
                      path={item.image_path}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      sizes="(max-width: 700px) 50vw, (max-width: 1200px) 33vw, 400px"
                    />
                    {item.is_conceptual && <span className="badge-concept">Imagem conceitual</span>}
                  </button>
                  {item.caption && <p className="gallery__caption">{item.caption}</p>}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label="Imagem ampliada"
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
      >
        {current && (
          <figure className="lightbox__figure">
            <div className="lightbox__img">
              <MediaImage path={current.image_path} alt={current.alt} fill sizes="100vw" />
            </div>
            <figcaption>
              {current.caption ?? current.alt}
              {current.is_conceptual && <em> — imagem conceitual</em>}
              <span className="lightbox__count">
                {(open ?? 0) + 1} / {shown.length}
              </span>
            </figcaption>
          </figure>
        )}
        <button type="button" className="lightbox__close" onClick={close} aria-label="Fechar">
          ×
        </button>
        {shown.length > 1 && (
          <>
            <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => step(-1)} aria-label="Anterior">
              ←
            </button>
            <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => step(1)} aria-label="Próxima">
              →
            </button>
          </>
        )}
      </dialog>
    </section>
  );
}
