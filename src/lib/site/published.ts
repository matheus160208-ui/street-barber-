import { DEFAULT_SECTIONS, DEFAULT_SETTINGS, defaultSnapshot } from "./defaults.ts";
import {
  SECTION_KEYS,
  sectionSchema,
  settingsSchema,
  type Section,
  type SectionKey,
  type SiteSnapshot,
} from "./schema.ts";

export type PublishedSite = SiteSnapshot & {
  releaseId: number | null;
  publishedAt: string | null;
  /** release: última publicação · defaults: nada publicado · fallback: banco indisponível */
  source: "release" | "defaults" | "fallback";
};

export type ReleaseQueryResult = {
  data: { id: number; snapshot: unknown; published_at: string } | null;
  error: { message: string } | null;
};

/**
 * Decide o que o site público mostra. Se o banco estiver fora do ar (ex.: projeto
 * gratuito pausado), mostra o conteúdo inicial em vez de uma página de erro.
 */
export function resolvePublished({ data, error }: ReleaseQueryResult): PublishedSite {
  if (error) return { ...defaultSnapshot(), releaseId: null, publishedAt: null, source: "fallback" };
  if (!data) return { ...defaultSnapshot(), releaseId: null, publishedAt: null, source: "defaults" };
  return {
    ...normalizeSnapshot(data.snapshot as Partial<SiteSnapshot>),
    releaseId: data.id,
    publishedAt: data.published_at,
    source: "release",
  };
}

/** Garante que snapshots antigos continuem válidos se novos campos forem adicionados. */
export function normalizeSnapshot(raw: Partial<SiteSnapshot>): SiteSnapshot {
  const base = defaultSnapshot();
  const settings = settingsSchema.safeParse({ ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) });
  const sections = {} as Record<SectionKey, Section>;
  for (const key of SECTION_KEYS) {
    const parsed = sectionSchema.safeParse({ ...DEFAULT_SECTIONS[key], ...(raw.sections?.[key] ?? {}) });
    sections[key] = parsed.success ? parsed.data : DEFAULT_SECTIONS[key];
  }
  return {
    version: 1,
    settings: settings.success ? settings.data : base.settings,
    sections,
    services: raw.services ?? [],
    plans: raw.plans ?? base.plans,
    gallery: raw.gallery ?? { categories: [], items: [] },
    reviews: raw.reviews ?? [],
  };
}
