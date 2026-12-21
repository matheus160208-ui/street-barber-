import type { SiteSnapshot } from "@/lib/site/schema";
import { REVIEW_SOURCE_LABELS } from "@/lib/site/schema";
import {
  formatAddress,
  formatHourRange,
  GENERAL_MESSAGE,
  instagramLink,
  isAddressPublishable,
  mapsDirectionsLink,
  mapsEmbedSrc,
  PLANS_MESSAGE,
  whatsappLink,
} from "@/lib/site/links";
import { Logo } from "@/components/brand/Logo";
import { ClipperArt } from "./ClipperArt";
import { GallerySection } from "./GallerySection";
import { Intro } from "./Intro";
import { MapEmbed } from "./MapEmbed";
import { MediaImage } from "./MediaImage";
import { MotionController } from "./MotionController";
import { PlansSection } from "./PlansSection";
import { ServicesSection } from "./ServicesSection";
import { SiteHeader, type NavItem } from "./SiteHeader";

type Props = { site: SiteSnapshot; preview?: boolean; year: number };

export function SiteHome({ site, preview = false, year }: Props) {
  const { settings, sections: s } = site;
  const booking = settings.cashbarberUrl;
  const wa = whatsappLink(settings.whatsappNumber, GENERAL_MESSAGE);
  const ig = instagramLink(settings.instagramHandle);
  const addressOk = isAddressPublishable(settings.address);
  const titleLines = s.hero.title.split("\n").filter(Boolean);

  const nav: NavItem[] = [
    { id: "inicio", label: "Início" },
    s.about.visible && { id: "apresentacao", label: "Apresentação" },
    s.services.visible && site.services.length > 0 && { id: "servicos", label: "Serviços" },
    s.plans.visible && site.plans.length > 0 && { id: "planos", label: "Planos Street" },
    s.gallery.visible && { id: "galeria", label: "Galeria" },
    s.reviews.visible && { id: "avaliacoes", label: "Avaliações" },
    s.location.visible && { id: "localizacao", label: "Localização" },
    s.contact.visible && { id: "contato", label: "Contato" },
  ].filter(Boolean) as NavItem[];

  return (
    <>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      {!preview && <Intro logo={<Logo height={300} priority className="intro__logo-img" />} />}
      <MotionController />
      <SiteHeader
        logo={<Logo height={58} className="site-header__logo-img" />}
        nav={nav}
        bookingUrl={booking}
        whatsappUrl={wa}
        instagramUrl={ig}
        instagramHandle={settings.instagramHandle}
      />

      <main id="conteudo" className="site">
        {/* ------------------------------ HERO ------------------------------ */}
        <section id="inicio" className="hero" aria-labelledby="hero-titulo">
          <div className="hero__bg" aria-hidden="true">
            <div className="hero__glow" />
            <div className="hero__grid" />
            {s.hero.image ? (
              <MediaImage path={s.hero.image} alt="" fill priority sizes="100vw" className="hero__banner" />
            ) : (
              <ClipperArt id="hero" className="hero__clipper" />
            )}
          </div>
          <div className="hero__content container">
            {s.hero.eyebrow ? <p className="eyebrow hero__eyebrow">{s.hero.eyebrow}</p> : null}
            <h1 id="hero-titulo" className="hero__title">
              {titleLines.map((line, i) => (
                <span key={i} className="hero__line" style={{ "--i": i } as React.CSSProperties}>
                  <span>{line}</span>
                </span>
              ))}
            </h1>
            {s.hero.subtitle && <p className="hero__subtitle">{s.hero.subtitle}</p>}
            <div className="hero__ctas">
              <a className="btn btn--primary btn--xl" href={booking} target="_blank" rel="noopener noreferrer">
                {s.hero.ctaLabel || "AGENDAR HORÁRIO"}
              </a>
              <a className="btn btn--ghost btn--xl" href="#planos">
                {s.hero.secondaryCtaLabel || "CONHECER OS PLANOS"}
              </a>
            </div>
          </div>
          <p className="concept-note hero__note">
            {s.hero.image
              ? s.hero.imageAlt
              : "Ilustração conceitual, não é foto da barbearia."}
          </p>
          <div className="marquee" aria-hidden="true">
            <div className="marquee__track">
              {Array.from({ length: 2 }).map((_, k) => (
                <span key={k}>
                  CORTE <i>✦</i> BARBA <i>✦</i> ACABAMENTO <i>✦</i> STREET UNLIMITED <i>✦</i> STREET WEEK <i>✦</i> UMUARAMA
                  — PR <i>✦</i>{" "}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* --------------------------- APRESENTAÇÃO -------------------------- */}
        {s.about.visible && (
          <section id="apresentacao" className="about" aria-labelledby="about-titulo">
            <div className="about__band" data-scrub aria-hidden="true">
              <div className="about__band-sticky">
                <p className="about__band-text">STREET COMPANY ✦ STREET COMPANY ✦ STREET COMPANY</p>
              </div>
            </div>
            <div className="container about__grid">
              <div className="about__title-wrap">
                {s.about.eyebrow ? <p className="eyebrow" data-reveal>{s.about.eyebrow}</p> : null}
                <h2 id="about-titulo" className="display display--xxl about__title" data-reveal>
                  {s.about.title}
                </h2>
              </div>
              <div className="about__body" data-reveal>
                {s.about.subtitle && <p className="lead">{s.about.subtitle}</p>}
                {s.about.body.split("\n").filter(Boolean).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                <div className="about__ctas">
                  <a className="btn btn--primary" href={booking} target="_blank" rel="noopener noreferrer">
                    Agendar horário
                  </a>
                  <a className="btn btn--link" href={ig} target="_blank" rel="noopener noreferrer">
                    @{settings.instagramHandle} ↗
                  </a>
                </div>
              </div>
              {s.about.image && (
                <figure className="about__figure" data-reveal>
                  <MediaImage path={s.about.image} alt={s.about.imageAlt} fill sizes="(max-width: 900px) 100vw, 40vw" />
                </figure>
              )}
            </div>
          </section>
        )}

        <ServicesSection section={s.services} services={site.services} bookingUrl={booking} />

        <PlansSection section={s.plans} plans={site.plans} whatsappNumber={settings.whatsappNumber} />

        <GallerySection
          section={s.gallery}
          categories={site.gallery.categories}
          items={site.gallery.items}
          instagramUrl={ig}
          instagramHandle={settings.instagramHandle}
        />

        {/* ----------------------------- AVALIAÇÕES ----------------------------- */}
        {s.reviews.visible && (
          <section id="avaliacoes" className="reviews" aria-labelledby="reviews-titulo">
            <div className="container">
              <div className="section-head">
                {s.reviews.eyebrow ? <p className="eyebrow" data-reveal>{s.reviews.eyebrow}</p> : null}
                <h2 id="reviews-titulo" className="display display--xl" data-reveal>
                  {s.reviews.title}
                </h2>
                {s.reviews.subtitle && (
                  <p className="lead" data-reveal>
                    {s.reviews.subtitle}
                  </p>
                )}
              </div>
              {site.reviews.length > 0 ? (
                <ul className="reviews__list">
                  {site.reviews.map((r, i) => (
                    <li key={r.id} className="review" data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
                      <blockquote>
                        {r.rating && (
                          <p className="review__stars" aria-label={`Nota ${r.rating} de 5`}>
                            {"★".repeat(r.rating)}
                            <span aria-hidden="true">{"★".repeat(5 - r.rating)}</span>
                          </p>
                        )}
                        <p className="review__body">“{r.body}”</p>
                        <footer>
                          <cite>{r.author_name}</cite>
                          <span>
                            {r.source_url ? (
                              <a href={r.source_url} target="_blank" rel="noopener noreferrer">
                                via {REVIEW_SOURCE_LABELS[r.source]}
                              </a>
                            ) : (
                              <>via {REVIEW_SOURCE_LABELS[r.source]}</>
                            )}
                            {r.review_date && (
                              <> · {new Date(r.review_date + "T12:00:00").toLocaleDateString("pt-BR", { month: "short", year: "numeric" })}</>
                            )}
                          </span>
                        </footer>
                      </blockquote>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="reviews__empty" data-reveal>
                  <p>Os depoimentos de clientes aparecem aqui assim que forem publicados.</p>
                  {settings.googleBusinessUrl && (
                    <a className="btn btn--outline" href={settings.googleBusinessUrl} target="_blank" rel="noopener noreferrer">
                      Ver no Google
                    </a>
                  )}
                </div>
              )}
              {site.reviews.length > 0 && settings.googleBusinessUrl && (
                <a className="btn btn--link reviews__more" href={settings.googleBusinessUrl} target="_blank" rel="noopener noreferrer">
                  Ver todas as avaliações no Google ↗
                </a>
              )}
            </div>
          </section>
        )}

        {/* ---------------------------- LOCALIZAÇÃO ---------------------------- */}
        {s.location.visible && (
          <section id="localizacao" className="location" aria-labelledby="location-titulo">
            <div className="container location__grid">
              <div>
                {s.location.eyebrow ? <p className="eyebrow" data-reveal>{s.location.eyebrow}</p> : null}
                <h2 id="location-titulo" className="display display--xl" data-reveal>
                  {s.location.title}
                </h2>
                <address className="location__address" data-reveal>
                  {addressOk ? (
                    formatAddress(settings.address)
                  ) : (
                    <>
                      {settings.address.city}, {settings.address.state}.{" "}
                      <span className="muted">Endereço completo pelo WhatsApp.</span>
                    </>
                  )}
                </address>
                <div className="location__hours" data-reveal>
                  <h3>Horários</h3>
                  <dl>
                    {settings.hours.map((h) => (
                      <div key={h.label}>
                        <dt>{h.label}</dt>
                        <dd>{formatHourRange(h.opens, h.closes)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="location__ctas" data-reveal>
                  {addressOk && (
                    <a className="btn btn--primary" href={mapsDirectionsLink(settings.address)} target="_blank" rel="noopener noreferrer">
                      Traçar rota
                    </a>
                  )}
                  <a className="btn btn--outline" href={booking} target="_blank" rel="noopener noreferrer">
                    Agendar
                  </a>
                  <a className="btn btn--outline" href={wa} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                  <a className="btn btn--outline" href={ig} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </div>
              </div>
              <div className="location__map" data-reveal>
                {addressOk ? (
                  <MapEmbed src={mapsEmbedSrc(settings.address)} />
                ) : (
                  <div className="location__map-empty">
                    <ClipperArt id="map" className="location__map-art" />
                    <p>O mapa será exibido quando o endereço for confirmado.</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------ CONTATO ------------------------------ */}
        {s.contact.visible && (
          <section id="contato" className="contact" aria-labelledby="contato-titulo">
            <div className="container">
              {s.contact.eyebrow ? <p className="eyebrow" data-reveal>{s.contact.eyebrow}</p> : null}
              <h2 id="contato-titulo" className="display display--xxl contact__title" data-reveal>
                {s.contact.title}
              </h2>
              {s.contact.subtitle && (
                <p className="lead" data-reveal>
                  {s.contact.subtitle}
                </p>
              )}
              <div className="contact__grid" data-reveal>
                <a className="contact__card" href={wa} target="_blank" rel="noopener noreferrer">
                  <small>WhatsApp</small>
                  <b>{settings.whatsappDisplay}</b>
                  <span>{s.contact.ctaLabel || "Chamar no WhatsApp"} ↗</span>
                </a>
                <a className="contact__card contact__card--hot" href={booking} target="_blank" rel="noopener noreferrer">
                  <small>Agendamento</small>
                  <b>CashBarber</b>
                  <span>{s.contact.secondaryCtaLabel || "Agendar horário"} ↗</span>
                </a>
                <a className="contact__card" href={ig} target="_blank" rel="noopener noreferrer">
                  <small>Instagram</small>
                  <b>@{settings.instagramHandle}</b>
                  <span>Seguir ↗</span>
                </a>
                <a className="contact__card" href={whatsappLink(settings.whatsappNumber, PLANS_MESSAGE)} target="_blank" rel="noopener noreferrer">
                  <small>Planos Street</small>
                  <b>Unlimited &amp; Week</b>
                  <span>Quero fazer parte ↗</span>
                </a>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ------------------------------- RODAPÉ ------------------------------- */}
      <footer className="footer">
        <div className="container footer__grid">
          <div className="footer__brand">
            <Logo height={120} />
            {s.footer.body && <p>{s.footer.body}</p>}
          </div>
          <nav aria-label="Rodapé">
            <ul>
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`}>{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer__info">
            <p>
              {settings.hours.map((h) => (
                <span key={h.label}>
                  {h.label}: {formatHourRange(h.opens, h.closes)}
                  <br />
                </span>
              ))}
            </p>
            <p>
              <a href={wa} target="_blank" rel="noopener noreferrer">
                {settings.whatsappDisplay}
              </a>
              <br />
              <a href={ig} target="_blank" rel="noopener noreferrer">
                @{settings.instagramHandle}
              </a>
              {settings.socialLinks.map((l) => (
                <span key={l.url}>
                  <br />
                  <a href={l.url} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </span>
              ))}
            </p>
          </div>
        </div>
        <div className="container footer__legal">
          <p>© {year} {settings.businessName}</p>
          <p>Ilustrações marcadas como conceituais não são fotos da barbearia.</p>
        </div>
      </footer>

      {/* ---------------------- Acesso flutuante (celular) --------------------- */}
      <div className="fab" role="group" aria-label="Acesso rápido">
        <a className="fab__btn fab__btn--book" href={booking} target="_blank" rel="noopener noreferrer">
          Agendar
        </a>
        <a className="fab__btn fab__btn--wa" href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
          <WhatsIcon />
          <span>WhatsApp</span>
        </a>
      </div>
    </>
  );
}

function WhatsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
    </svg>
  );
}
