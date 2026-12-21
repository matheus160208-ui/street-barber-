import "server-only";
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MEDIA_BUCKET } from "@/lib/env";
import { MAX_IMAGE_BYTES, sniffImage, type ImageInfo } from "./image-validation";

const FOLDERS = ["services", "plans", "gallery", "sections"] as const;
export type MediaFolder = (typeof FOLDERS)[number];

/** Valida e envia a imagem ao Storage com a sessão do administrador (RLS). */
export async function uploadImage(
  supabase: SupabaseClient,
  file: File,
  folder: MediaFolder,
): Promise<{ path: string; info: ImageInfo }> {
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Imagem acima de 8 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const info = sniffImage(bytes);
  if (!info) throw new Error("Formato não suportado. Use JPG, PNG, WebP ou AVIF.");
  const path = `${folder}/${randomUUID()}.${info.ext}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, bytes, {
    contentType: info.mime,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(`Falha no envio: ${error.message}`);
  return { path, info };
}

/**
 * Remove arquivos que não estão no rascunho nem nas últimas publicações
 * (mantidas para permitir republicar versões anteriores).
 */
export async function cleanupUnusedMedia(supabase: SupabaseClient, keepReleases = 10) {
  const referenced = new Set<string>();
  const collect = (value: unknown) => {
    const json = JSON.stringify(value ?? null);
    for (const m of json.matchAll(/"((?:services|plans|gallery|sections)\/[0-9a-f-]{36}\.(?:jpg|png|webp|avif))"/g)) {
      referenced.add(m[1]);
    }
  };
  const [releases, services, plans, gallery, sections] = await Promise.all([
    supabase.from("releases").select("snapshot").order("published_at", { ascending: false }).limit(keepReleases),
    supabase.from("services").select("image_path"),
    supabase.from("plans").select("image_path"),
    supabase.from("gallery_items").select("image_path"),
    supabase.from("content_sections").select("data"),
  ]);
  for (const r of [releases, services, plans, gallery, sections]) {
    if (r.error) return { removed: 0 }; // na dúvida, não apaga nada
    collect(r.data);
  }
  const toRemove: string[] = [];
  for (const folder of FOLDERS) {
    const { data, error } = await supabase.storage.from(MEDIA_BUCKET).list(folder, { limit: 1000 });
    if (error) return { removed: 0 };
    for (const obj of data ?? []) {
      const path = `${folder}/${obj.name}`;
      if (!referenced.has(path)) toRemove.push(path);
    }
  }
  if (toRemove.length) await supabase.storage.from(MEDIA_BUCKET).remove(toRemove);
  return { removed: toRemove.length };
}
