import type { PublicPlan, Section } from "@/lib/site/schema";
import { FAMILY_LABELS, MODALITY_LABELS, PLAN_FAMILIES } from "@/lib/site/schema";
import { formatPrice, planInterestMessage, whatsappLink } from "@/lib/site/links";
import { MediaImage } from "./MediaImage";
import { TiltCard } from "./TiltCard";

type Props = { section: Section; plans: PublicPlan[]; whatsappNumber: string };

const FAMILY_TAGLINE: Record<(typeof PLAN_FAMILIES)[number], string> = {
  unlimited: "Roxo intenso. Sem limite nos dias de funcionamento.",
  week: "Preto absoluto. Segunda a quarta, sem limite.",
};

export function PlansSection({ section, plans, whatsappNumber }: Props) {
  if (!section.visible || plans.length === 0) return null;
  const families = PLAN_FAMILIES.map((f) => ({
    family: f,
    plans: plans.filter((p) => p.family === f),
  })).filter((g) => g.plans.length > 0);
  const cta = section.ctaLabel || "QUERO FAZER PARTE DA STREET.";

  return (
    <>
      <section id="planos" className="plans" data-scrub aria-labelledby="planos-titulo">
        <div className="plans__sticky">
          <div className="plans__bg plans__bg--unlimited" aria-hidden="true" />
          <div className="plans__bg plans__bg--week" aria-hidden="true" />
          <div className="plans__beam" aria-hidden="true" />
          <div className="plans__track" data-scrub-track>
            <div className="plans__panel plans__panel--intro">
              {section.eyebrow ? <p className="eyebrow">{section.eyebrow}</p> : null}
              <h2 id="planos-titulo" className="display display--xl">
                {section.title}
              </h2>
              {section.subtitle && <p className="lead">{section.subtitle}</p>}
              <p className="plans__hint" aria-hidden="true">
                Role para entrar <span>→</span>
              </p>
            </div>

            {families.map(({ family, plans: group }) => (
              <div key={family} className={`plans__panel plans__panel--family is-${family}`}>
                <header className="plans__family-head">
                  <h3 className="display display--lg plans__family-name">
                    {FAMILY_LABELS[family].split(" ").map((w, i) => (
                      <span key={i}>{w}</span>
                    ))}
                  </h3>
                  <p className="plans__family-tag">{FAMILY_TAGLINE[family]}</p>
                  {group[0]?.conditions && <p className="plans__family-cond">{group[0].conditions}</p>}
                </header>
                <div className="plans__cards">
                  {group.map((plan, i) => {
                    const price = formatPrice(plan.price_cents) ?? "";
                    return (
                      <TiltCard key={plan.id} className={`plan-card is-${family}`} style={{ "--i": i } as React.CSSProperties}>
                        <div className="plan-card__inner">
                          {plan.image_path && (
                            <MediaImage
                              path={plan.image_path}
                              alt=""
                              fill
                              sizes="(max-width: 900px) 80vw, 360px"
                              className="plan-card__img"
                            />
                          )}
                          <span className="plan-card__glare" aria-hidden="true" />
                          <p className="plan-card__family">{FAMILY_LABELS[family]}</p>
                          <h4 className="plan-card__modality">{MODALITY_LABELS[plan.modality]}</h4>
                          <p className="plan-card__price">
                            <span className="sr-only">Valor: </span>
                            {price}
                            {plan.period_label && <small> {plan.period_label}</small>}
                          </p>
                          {plan.description && <p className="plan-card__desc">{plan.description}</p>}
                          {plan.conditions && plan.conditions !== group[0]?.conditions && (
                            <p className="plan-card__cond">{plan.conditions}</p>
                          )}
                          <a
                            className="btn btn--primary plan-card__cta"
                            href={whatsappLink(whatsappNumber, planInterestMessage(plan.name, price))}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${cta} Plano ${plan.name}, ${price} — abre o WhatsApp`}
                          >
                            {cta}
                          </a>
                        </div>
                      </TiltCard>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="comparar-planos" className="compare" aria-labelledby="compare-titulo">
        <div className="container">
          <h2 id="compare-titulo" className="display display--lg" data-reveal>
            OS SEIS PLANOS LADO A LADO.
          </h2>
          <div className="compare__wrap" data-reveal>
            <table className="compare__table">
              <caption className="sr-only">Comparação dos planos Street Unlimited e Street Week</caption>
              <thead>
                <tr>
                  <th scope="col">Plano</th>
                  <th scope="col">Modalidade</th>
                  <th scope="col">Valor</th>
                  <th scope="col">Quando usar</th>
                  <th scope="col">
                    <span className="sr-only">Ação</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => {
                  const price = formatPrice(plan.price_cents) ?? "";
                  return (
                    <tr key={plan.id} className={`is-${plan.family}`}>
                      <th scope="row">{FAMILY_LABELS[plan.family]}</th>
                      <td>{MODALITY_LABELS[plan.modality]}</td>
                      <td className="compare__price">
                        {price}
                        {plan.period_label && <small> {plan.period_label}</small>}
                      </td>
                      <td>{plan.conditions}</td>
                      <td>
                        <a
                          className="compare__cta"
                          href={whatsappLink(whatsappNumber, planInterestMessage(plan.name, price))}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Quero o plano ${plan.name} — abre o WhatsApp`}
                        >
                          Quero este →
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <a
            className="btn btn--primary btn--xl compare__main-cta"
            href={whatsappLink(
              whatsappNumber,
              "Olá, Street Company! Quero fazer parte da Street. Pode me explicar os planos Street Unlimited e Street Week?",
            )}
            target="_blank"
            rel="noopener noreferrer"
            data-reveal
          >
            {cta}
          </a>
        </div>
      </section>
    </>
  );
}
