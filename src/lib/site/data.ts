import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import { DEFAULT_SECTIONS, DEFAULT_SETTINGS, defaultSnapshot } from "./defaults";
import {
  SECTION_KEYS,
  sectionSchema,
  settingsSchema,
  type Section,
  type SectionKey,
  type SiteSnapshot,
} from "./schema";

export const SITE_TAG = "published-site";

export type PublishedSite = SiteSnapshot & {
  releaseId: number | null;
  publishedAt: string | null;
  source: "release" | "defaults";
};

/** Versão publicada do site (cacheada; invalidada ao publicar). */
export async function getPublishedSite(): Promise<PublishedSite> {
  "use cache";
  cacheTag(SITE_TAG);
  cacheLife("hours");

  if (!isSupabaseConfigured) {
    return { ...defaultSnapshot(), releaseId: null, publishedAt: null, source: "defaults" };
  }
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("releases")
    .select("id, snapshot, published_at")
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Falha ao carregar o site publicado: ${error.message}`);
  if (!data) {
    return { ...defaultSnapshot(), releaseId: null, publishedAt: null, source: "defaults" };
  }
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

/**
 * Monta o snapshot a partir do rascunho (tabelas). Usado na pré-visualização e
 * na publicação — o que se vê na prévia é exatamente o que será publicado.
 */
export async function buildDraftSnapshot(supabase: SupabaseClient): Promise<SiteSnapshot> {
  const [settings, sections, services, plans, categories, items, reviews] = await Promise.all([
    supabase.from("site_settings").select("data").eq("id", 1).maybeSingle(),
    supabase.from("content_sections").select("key, data"),
    supabase
      .from("services")
      .select("id, category, name, description, price_cents, duration_minutes, image_path")
      .eq("active", true)
      .order("position")
      .order("created_at"),
    supabase
      .from("plans")
      .select("id, family, modality, name, price_cents, period_label, description, conditions, image_path")
      .eq("published", true)
      .order("position"),
    supabase.from("gallery_categories").select("id, name, slug").order("position"),
    supabase
      .from("gallery_items")
      .select("id, category_id, image_path, width, height, alt, caption, is_conceptual")
      .eq("active", true)
      .order("position")
      .order("created_at"),
    supabase
      .from("reviews")
      .select("id, author_name, rating, body, source, source_url, review_date")
      .eq("status", "approved")
      .eq("active", true)
      .order("position")
      .order("created_at", { ascending: false }),
  ]);
  for (const r of [settings, sections, services, plans, categories, items, reviews]) {
    if (r.error) throw new Error(`Falha ao ler rascunho: ${r.error.message}`);
  }
  const sectionMap: Partial<Record<SectionKey, Section>> = {};
  for (const row of sections.data ?? []) {
    if ((SECTION_KEYS as readonly string[]).includes(row.key)) {
      sectionMap[row.key as SectionKey] = row.data as Section;
    }
  }
  return normalizeSnapshot({
    settings: (settings.data?.data as SiteSnapshot["settings"]) ?? DEFAULT_SETTINGS,
    sections: sectionMap as Record<SectionKey, Section>,
    services: (services.data ?? []) as SiteSnapshot["services"],
    plans: (plans.data ?? []) as SiteSnapshot["plans"],
    gallery: {
      categories: categories.data ?? [],
      items: (items.data ?? []) as SiteSnapshot["gallery"]["items"],
    },
    reviews: (reviews.data ?? []) as SiteSnapshot["reviews"],
  });
}

/** Ano corrente para o rodapé (cacheado; evita valor instável na pré-renderização). */
export async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
