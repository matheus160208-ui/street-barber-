import { z } from "zod";

/** Esquemas compartilhados entre painel (validação no servidor) e site público. */

const trimmed = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable();

export const SERVICE_CATEGORIES = ["cortes", "barba", "acabamentos", "combos"] as const;
export const CATEGORY_LABELS: Record<(typeof SERVICE_CATEGORIES)[number], string> = {
  cortes: "Cortes",
  barba: "Barba",
  acabamentos: "Acabamentos",
  combos: "Combos",
};

export const PLAN_FAMILIES = ["unlimited", "week"] as const;
export const PLAN_MODALITIES = ["corte", "barba", "corte_barba"] as const;
export const MODALITY_LABELS: Record<(typeof PLAN_MODALITIES)[number], string> = {
  corte: "Corte",
  barba: "Barba",
  corte_barba: "Corte + Barba",
};
export const FAMILY_LABELS: Record<(typeof PLAN_FAMILIES)[number], string> = {
  unlimited: "STREET UNLIMITED",
  week: "STREET WEEK",
};

export const REVIEW_SOURCES = ["google", "instagram", "whatsapp", "presencial", "outro"] as const;
export const REVIEW_SOURCE_LABELS: Record<(typeof REVIEW_SOURCES)[number], string> = {
  google: "Google",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  presencial: "Presencial",
  outro: "Outro",
};

export const SECTION_KEYS = [
  "hero",
  "about",
  "services",
  "plans",
  "gallery",
  "reviews",
  "location",
  "contact",
  "footer",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export const SECTION_LABELS: Record<SectionKey, string> = {
  hero: "Home (abertura)",
  about: "Apresentação",
  services: "Serviços",
  plans: "Planos Street",
  gallery: "Galeria",
  reviews: "Avaliações",
  location: "Localização",
  contact: "Contato",
  footer: "Rodapé",
};

const timeHHMM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use o formato HH:MM");
export const DAY_CODES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

export const hoursEntrySchema = z.object({
  label: trimmed(40).min(2),
  days: z.array(z.enum(DAY_CODES)).min(1),
  opens: timeHHMM,
  closes: timeHHMM,
});

const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .url("URL inválida")
  .refine((u) => u.startsWith("https://"), "Use um endereço https://");

export const settingsSchema = z.object({
  businessName: trimmed(80).min(2),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^55\d{10,11}$/, "Use DDI+DDD+número, só dígitos (ex.: 5544999117528)"),
  whatsappDisplay: trimmed(30).min(8),
  instagramHandle: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9._]{1,30}$/, "Informe só o usuário, sem @"),
  cashbarberUrl: httpsUrl,
  address: z.object({
    street: trimmed(120),
    number: trimmed(20),
    complement: trimmed(80),
    district: trimmed(80),
    city: trimmed(80),
    state: trimmed(2),
    postalCode: trimmed(9),
    confirmed: z.boolean(),
  }),
  googleBusinessUrl: z.union([httpsUrl, z.literal("")]),
  hours: z.array(hoursEntrySchema).max(7),
  socialLinks: z
    .array(z.object({ label: trimmed(30).min(2), url: httpsUrl }))
    .max(8),
  seo: z.object({
    title: trimmed(70).min(10),
    description: trimmed(170).min(50),
  }),
});
export type SiteSettings = z.infer<typeof settingsSchema>;

export const sectionSchema = z.object({
  visible: z.boolean(),
  eyebrow: trimmed(60),
  title: trimmed(160),
  subtitle: trimmed(300),
  body: trimmed(1500),
  ctaLabel: trimmed(50),
  secondaryCtaLabel: trimmed(50),
  image: z.string().max(300).nullable(),
  imageAlt: trimmed(200),
});
export type Section = z.infer<typeof sectionSchema>;

export const serviceInputSchema = z.object({
  category: z.enum(SERVICE_CATEGORIES),
  name: trimmed(80).min(2, "Nome muito curto"),
  description: optionalText(600),
  price_cents: z.number().int().min(0).max(10_000_000).nullable(),
  duration_minutes: z.number().int().min(5).max(600).nullable(),
  active: z.boolean(),
});

export const planInputSchema = z.object({
  name: trimmed(80).min(2),
  price_cents: z.number().int().min(0).max(10_000_000),
  period_label: optionalText(40),
  description: optionalText(600),
  conditions: optionalText(600),
  published: z.boolean(),
});

export const galleryItemInputSchema = z.object({
  category_id: z.string().uuid().nullable(),
  alt: trimmed(200).min(3, "Descreva a imagem (texto alternativo)"),
  caption: optionalText(200),
  is_conceptual: z.boolean(),
  active: z.boolean(),
});

export const galleryCategoryInputSchema = z.object({
  name: trimmed(40).min(2),
});

export const reviewInputSchema = z.object({
  author_name: trimmed(80).min(2),
  rating: z.number().int().min(1).max(5).nullable(),
  body: trimmed(1200).min(3),
  source: z.enum(REVIEW_SOURCES),
  source_url: z.union([httpsUrl, z.literal("")]).transform((v) => (v === "" ? null : v)),
  review_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .or(z.literal("").transform(() => null)),
  status: z.enum(["pending", "approved"]),
  active: z.boolean(),
});

/* ------------------------------------------------------------------ */
/* Snapshot publicado (o que o site público lê)                        */
/* ------------------------------------------------------------------ */
export type PublicService = {
  id: string;
  category: (typeof SERVICE_CATEGORIES)[number];
  name: string;
  description: string | null;
  price_cents: number | null;
  duration_minutes: number | null;
  image_path: string | null;
};
export type PublicPlan = {
  id: string;
  family: (typeof PLAN_FAMILIES)[number];
  modality: (typeof PLAN_MODALITIES)[number];
  name: string;
  price_cents: number;
  period_label: string | null;
  description: string | null;
  conditions: string | null;
  image_path: string | null;
};
export type PublicGalleryCategory = { id: string; name: string; slug: string };
export type PublicGalleryItem = {
  id: string;
  category_id: string | null;
  image_path: string;
  width: number | null;
  height: number | null;
  alt: string;
  caption: string | null;
  is_conceptual: boolean;
};
export type PublicReview = {
  id: string;
  author_name: string;
  rating: number | null;
  body: string;
  source: (typeof REVIEW_SOURCES)[number];
  source_url: string | null;
  review_date: string | null;
};

export type SiteSnapshot = {
  version: 1;
  settings: SiteSettings;
  sections: Record<SectionKey, Section>;
  services: PublicService[];
  plans: PublicPlan[];
  gallery: { categories: PublicGalleryCategory[]; items: PublicGalleryItem[] };
  reviews: PublicReview[];
};
