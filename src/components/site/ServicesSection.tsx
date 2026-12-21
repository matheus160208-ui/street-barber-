"use client";

import { useId, useRef, useState } from "react";
import type { PublicService, Section } from "@/lib/site/schema";
import { CATEGORY_LABELS, SERVICE_CATEGORIES } from "@/lib/site/schema";
import { formatDuration, formatPrice } from "@/lib/site/links";
import { MediaImage } from "./MediaImage";

type Props = {
  section: Section;
  services: PublicService[];
  bookingUrl: string;
};

export function ServicesSection({ section, services, bookingUrl }: Props) {
  const groups = SERVICE_CATEGORIES.map((c) => ({
    category: c,
    items: services.filter((s) => s.category === c),
  })).filter((g) => g.items.length > 0);
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();

  if (!section.visible || groups.length === 0) return null;
  const current = groups[Math.min(active, groups.length - 1)];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % groups.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + groups.length) % groups.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = groups.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="servicos" className="services" aria-labelledby="servicos-titulo">
      <div className="container">
        <div className="section-head">
          {section.eyebrow ? <p className="eyebrow" data-reveal>{section.eyebrow}</p> : null}
          <h2 id="servicos-titulo" className="display display--xl" data-reveal>
            {section.title}
          </h2>
          {section.subtitle && (
            <p className="lead" data-reveal>
              {section.subtitle}
            </p>
          )}
        </div>

        <div className="services__tabs" role="tablist" aria-label="Categorias de serviço">
          {groups.map((g, i) => (
            <button
              key={g.category}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              type="button"
              id={`${uid}-tab-${g.category}`}
              aria-selected={i === active}
              aria-controls={`${uid}-panel`}
              tabIndex={i === active ? 0 : -1}
              className="services__tab"
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {CATEGORY_LABELS[g.category]}
              <span className="services__count">{g.items.length}</span>
            </button>
          ))}
        </div>

        <div
          id={`${uid}-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${current.category}`}
          className="services__list"
          key={current.category}
        >
          {current.items.map((s, i) => {
            const price = formatPrice(s.price_cents);
            const duration = formatDuration(s.duration_minutes);
            return (
              <article key={s.id} className="service-row" style={{ "--i": i } as React.CSSProperties}>
                {s.image_path && (
                  <div className="service-row__img">
                    <MediaImage path={s.image_path} alt="" fill sizes="96px" />
                  </div>
                )}
                <div className="service-row__main">
                  <h3 className="service-row__name">{s.name}</h3>
                  {s.description && <p className="service-row__desc">{s.description}</p>}
                </div>
                <dl className="service-row__meta">
                  <div>
                    <dt>Valor</dt>
                    <dd>{price ?? "Consulte"}</dd>
                  </div>
                  {duration && (
                    <div>
                      <dt>Duração</dt>
                      <dd>{duration}</dd>
                    </div>
                  )}
                </dl>
                <a
                  className="btn btn--outline service-row__cta"
                  href={bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${section.ctaLabel || "Agendar"} ${s.name} no CashBarber`}
                >
                  {section.ctaLabel || "Agendar"}
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
