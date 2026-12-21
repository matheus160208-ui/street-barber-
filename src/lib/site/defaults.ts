import type { Section, SectionKey, SiteSettings, SiteSnapshot } from "./schema";

/**
 * Conteúdo inicial. Contém apenas dados fornecidos pelo cliente.
 * Preços e durações de serviços e o endereço ficam vazios até confirmação.
 * Também é a base de `supabase/seed.sql` (gerado por scripts/generate-seed.ts).
 */
export const DEFAULT_SETTINGS: SiteSettings = {
  businessName: "Street Company Barbearia",
  whatsappNumber: "5544999117528",
  whatsappDisplay: "(44) 99911-7528",
  instagramHandle: "streetcompanybarbearia",
  cashbarberUrl: "https://cashbarber.com.br/streetcompanybarbearia/login",
  address: {
    street: "",
    number: "",
    complement: "",
    district: "",
    city: "Umuarama",
    state: "PR",
    postalCode: "",
    confirmed: false,
  },
  googleBusinessUrl: "",
  hours: [
    { label: "Segunda a sexta", days: ["Mo", "Tu", "We", "Th", "Fr"], opens: "09:00", closes: "20:00" },
    { label: "Sábado", days: ["Sa"], opens: "09:00", closes: "19:00" },
  ],
  socialLinks: [],
  seo: {
    title: "Street Company Barbearia | Barbearia em Umuarama-PR",
    description:
      "Barbearia em Umuarama-PR: corte masculino, barba e os planos Street Unlimited e Street Week. Agende seu horário online.",
  },
};

const empty: Section = {
  visible: true,
  eyebrow: "",
  title: "",
  subtitle: "",
  body: "",
  ctaLabel: "",
  secondaryCtaLabel: "",
  image: null,
  imageAlt: "",
};

export const DEFAULT_SECTIONS: Record<SectionKey, Section> = {
  hero: {
    ...empty,
    eyebrow: "Umuarama, PR",
    title: "MAIS QUE BARBEARIA.\nUMA EXPERIÊNCIA STREET.",
    subtitle: "Corte, barba e planos de assinatura. Agende online em poucos cliques.",
    ctaLabel: "AGENDAR HORÁRIO",
    secondaryCtaLabel: "CONHECER OS PLANOS",
  },
  about: {
    ...empty,
    eyebrow: "",
    title: "ESTILO É CULTURA.",
    body:
      "Na Street Company o visual é tratado com a mesma atenção que a cultura urbana dá a cada detalhe: precisão na máquina, acabamento limpo e um ambiente feito para quem leva o próprio estilo a sério.",
  },
  services: {
    ...empty,
    eyebrow: "",
    title: "O CORTE CERTO PARA CADA ESTILO.",
    subtitle: "Escolha o serviço e agende direto pelo CashBarber.",
    ctaLabel: "AGENDAR",
  },
  plans: {
    ...empty,
    eyebrow: "",
    title: "ENTRE PARA A STREET.",
    subtitle: "Dois jeitos de manter o visual em dia: Street Unlimited e Street Week.",
    ctaLabel: "QUERO FAZER PARTE DA STREET.",
  },
  gallery: {
    ...empty,
    eyebrow: "",
    title: "TRABALHOS E AMBIENTE.",
  },
  reviews: {
    ...empty,
    eyebrow: "",
    title: "QUEM PASSOU PELA CADEIRA.",
  },
  location: {
    ...empty,
    eyebrow: "",
    title: "COLA NA STREET.",
  },
  contact: {
    ...empty,
    eyebrow: "",
    title: "FALA COM A GENTE.",
    subtitle: "Dúvidas sobre planos e horários pelo WhatsApp. Agendamentos pelo CashBarber.",
    ctaLabel: "CHAMAR NO WHATSAPP",
    secondaryCtaLabel: "AGENDAR HORÁRIO",
  },
  footer: {
    ...empty,
    body: "Street Company Barbearia — Umuarama, PR.",
  },
};

export const PLAN_CONDITIONS = {
  unlimited: "Uso ilimitado nos dias em que a barbearia estiver aberta, conforme a modalidade.",
  week: "Uso ilimitado de segunda a quarta, todas as modalidades.",
} as const;

export const DEFAULT_PLANS: (SiteSnapshot["plans"][number] & { position: number })[] = [
  plan("unlimited", "corte", "Street Unlimited Corte", 8990, 1),
  plan("unlimited", "barba", "Street Unlimited Barba", 8990, 2),
  plan("unlimited", "corte_barba", "Street Unlimited Corte + Barba", 16990, 3),
  plan("week", "corte", "Street Week Corte", 7490, 4),
  plan("week", "barba", "Street Week Barba", 7490, 5),
  plan("week", "corte_barba", "Street Week Corte + Barba", 15490, 6),
];

function plan(
  family: "unlimited" | "week",
  modality: "corte" | "barba" | "corte_barba",
  name: string,
  price_cents: number,
  position: number,
) {
  return {
    id: `default-${family}-${modality}`,
    family,
    modality,
    name,
    price_cents,
    period_label: null,
    description: null,
    conditions: PLAN_CONDITIONS[family],
    image_path: null,
    position,
  };
}

/** Serviços conhecidos pelas modalidades dos planos; preço e duração a confirmar. */
export const DEFAULT_SERVICES: SiteSnapshot["services"] = [
  { id: "default-corte", category: "cortes", name: "Corte", description: null, price_cents: null, duration_minutes: null, image_path: null },
  { id: "default-barba", category: "barba", name: "Barba", description: null, price_cents: null, duration_minutes: null, image_path: null },
  { id: "default-corte-barba", category: "combos", name: "Corte + Barba", description: null, price_cents: null, duration_minutes: null, image_path: null },
];

export const DEFAULT_GALLERY_CATEGORIES = [
  { name: "Cortes", slug: "cortes" },
  { name: "Barba", slug: "barba" },
  { name: "Ambiente", slug: "ambiente" },
];

export function defaultSnapshot(): SiteSnapshot {
  return {
    version: 1,
    settings: DEFAULT_SETTINGS,
    sections: DEFAULT_SECTIONS,
    services: DEFAULT_SERVICES,
    plans: DEFAULT_PLANS.map(withoutPosition),
    gallery: { categories: [], items: [] },
    reviews: [],
  };
}

function withoutPosition<T extends { position: number }>(p: T): Omit<T, "position"> {
  const copy: Partial<T> = { ...p };
  delete copy.position;
  return copy as Omit<T, "position">;
}
