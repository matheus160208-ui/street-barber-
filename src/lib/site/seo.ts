import type { SiteSnapshot } from "./schema";
import { FAMILY_LABELS, MODALITY_LABELS } from "./schema";
import { instagramLink, isAddressPublishable, openingHoursSpecification } from "./links";

/** Dados estruturados (schema.org). Endereço só entra quando confirmado no painel. */
export function buildJsonLd(site: SiteSnapshot, siteUrl: string) {
  const { settings } = site;
  const a = settings.address;
  const sameAs = [instagramLink(settings.instagramHandle), ...settings.socialLinks.map((l) => l.url)];
  if (settings.googleBusinessUrl) sameAs.push(settings.googleBusinessUrl);

  return {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": `${siteUrl}/#barbearia`,
    name: settings.businessName,
    url: siteUrl,
    telephone: `+${settings.whatsappNumber}`,
    description: settings.seo.description,
    areaServed: { "@type": "City", name: "Umuarama", containedInPlace: "Paraná, Brasil" },
    ...(isAddressPublishable(a)
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: [a.street, a.number, a.complement].filter(Boolean).join(", "),
            addressLocality: a.city,
            addressRegion: a.state,
            postalCode: a.postalCode || undefined,
            addressCountry: "BR",
          },
        }
      : {}),
    openingHoursSpecification: openingHoursSpecification(settings.hours),
    sameAs,
    potentialAction: {
      "@type": "ReserveAction",
      target: settings.cashbarberUrl,
      name: "Agendar horário",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Planos Street",
      itemListElement: site.plans.map((p) => ({
        "@type": "Offer",
        name: `${FAMILY_LABELS[p.family]} — ${MODALITY_LABELS[p.modality]}`,
        price: (p.price_cents / 100).toFixed(2),
        priceCurrency: "BRL",
        description: p.conditions ?? undefined,
      })),
    },
  };
}
