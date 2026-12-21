"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminAction } from "@/lib/auth";
import { bool, fail, file, intOrNull, ok, str, zodMessage, type ActionState } from "@/lib/admin/form";
import { uploadImage, type MediaFolder } from "@/lib/admin/media";
import { parsePriceToCents } from "@/lib/site/links";
import {
  DAY_CODES,
  SECTION_KEYS,
  galleryCategoryInputSchema,
  galleryItemInputSchema,
  planInputSchema,
  reviewInputSchema,
  sectionSchema,
  serviceInputSchema,
  settingsSchema,
  type SectionKey,
} from "@/lib/site/schema";

const uuid = z.string().uuid();

function done(path: string, message: string): ActionState {
  revalidatePath("/admin", "layout");
  revalidatePath(path);
  return ok(message);
}

async function guard<T>(fn: () => Promise<T>): Promise<T | ActionState> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    return fail(e instanceof Error ? e.message : "Erro inesperado.");
  }
}

function price(fd: FormData, key: string): number | null {
  const cents = parsePriceToCents(str(fd, key));
  if (Number.isNaN(cents)) throw new Error("Valor inválido. Use o formato 89,90.");
  return cents;
}

async function maybeUpload(
  supabase: Awaited<ReturnType<typeof requireAdminAction>>["supabase"],
  fd: FormData,
  folder: MediaFolder,
) {
  const f = file(fd, "image");
  return f ? uploadImage(supabase, f, folder) : null;
}

/* ------------------------------- Serviços -------------------------------- */
export async function saveServiceAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const { supabase } = await requireAdminAction();
    const id = str(fd, "id");
    const parsed = serviceInputSchema.safeParse({
      category: str(fd, "category"),
      name: str(fd, "name"),
      description: str(fd, "description"),
      price_cents: price(fd, "price"),
      duration_minutes: intOrNull(fd, "duration_minutes"),
      active: bool(fd, "active"),
    });
    if (!parsed.success) return fail(zodMessage(parsed.error));
    const upload = await maybeUpload(supabase, fd, "services");
    const row: Record<string, unknown> = { ...parsed.data };
    if (upload) row.image_path = upload.path;
    if (bool(fd, "remove_image")) row.image_path = null;

    if (id) {
      if (!uuid.safeParse(id).success) return fail("Serviço inválido.");
      const { error } = await supabase.from("services").update(row).eq("id", id);
      if (error) return fail(error.message);
      return done("/admin/servicos", "Serviço atualizado (rascunho).");
    }
    const { data: last } = await supabase
      .from("services")
      .select("position")
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error } = await supabase.from("services").insert({ ...row, position: (last?.position ?? 0) + 1 });
    if (error) return fail(error.message);
    return done("/admin/servicos", "Serviço criado (rascunho).");
  }) as Promise<ActionState>;
}

export async function deleteServiceAction(fd: FormData) {
  const { supabase } = await requireAdminAction();
  const id = uuid.parse(str(fd, "id"));
  await supabase.from("services").delete().eq("id", id);
  revalidatePath("/admin", "layout");
}

/* -------------------------------- Planos --------------------------------- */
export async function savePlanAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const { supabase } = await requireAdminAction();
    const id = uuid.safeParse(str(fd, "id"));
    if (!id.success) return fail("Plano inválido.");
    const cents = price(fd, "price");
    if (cents === null) return fail("Informe o valor do plano.");
    const parsed = planInputSchema.safeParse({
      name: str(fd, "name"),
      price_cents: cents,
      period_label: str(fd, "period_label"),
      description: str(fd, "description"),
      conditions: str(fd, "conditions"),
      published: bool(fd, "published"),
    });
    if (!parsed.success) return fail(zodMessage(parsed.error));
    const upload = await maybeUpload(supabase, fd, "plans");
    const row: Record<string, unknown> = { ...parsed.data };
    if (upload) row.image_path = upload.path;
    if (bool(fd, "remove_image")) row.image_path = null;
    const { error } = await supabase.from("plans").update(row).eq("id", id.data);
    if (error) return fail(error.message);
    return done("/admin/planos", "Plano atualizado (rascunho).");
  }) as Promise<ActionState>;
}

/* -------------------------------- Galeria -------------------------------- */
export async function saveGalleryItemAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const { supabase } = await requireAdminAction();
    const id = str(fd, "id");
    const cat = str(fd, "category_id");
    const parsed = galleryItemInputSchema.safeParse({
      category_id: cat === "" ? null : cat,
      alt: str(fd, "alt"),
      caption: str(fd, "caption"),
      is_conceptual: bool(fd, "is_conceptual"),
      active: bool(fd, "active"),
    });
    if (!parsed.success) return fail(zodMessage(parsed.error));
    const upload = await maybeUpload(supabase, fd, "gallery");
    const row: Record<string, unknown> = { ...parsed.data };
    if (upload) {
      row.image_path = upload.path;
      row.width = upload.info.width;
      row.height = upload.info.height;
    }
    if (id) {
      if (!uuid.safeParse(id).success) return fail("Item inválido.");
      const { error } = await supabase.from("gallery_items").update(row).eq("id", id);
      if (error) return fail(error.message);
      return done("/admin/galeria", upload ? "Imagem substituída (rascunho)." : "Item atualizado (rascunho).");
    }
    if (!upload) return fail("Selecione uma imagem.");
    const { data: first } = await supabase
      .from("gallery_items")
      .select("position")
      .order("position", { ascending: true })
      .limit(1)
      .maybeSingle();
    const { error } = await supabase.from("gallery_items").insert({ ...row, position: (first?.position ?? 1) - 1 });
    if (error) return fail(error.message);
    return done("/admin/galeria", "Imagem adicionada (rascunho).");
  }) as Promise<ActionState>;
}

export async function deleteGalleryItemAction(fd: FormData) {
  const { supabase } = await requireAdminAction();
  const id = uuid.parse(str(fd, "id"));
  await supabase.from("gallery_items").delete().eq("id", id);
  revalidatePath("/admin", "layout");
}

export async function saveGalleryCategoryAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const { supabase } = await requireAdminAction();
    const parsed = galleryCategoryInputSchema.safeParse({ name: str(fd, "name") });
    if (!parsed.success) return fail(zodMessage(parsed.error));
    const slug = parsed.data.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    const id = str(fd, "id");
    if (id) {
      const { error } = await supabase.from("gallery_categories").update({ name: parsed.data.name }).eq("id", uuid.parse(id));
      if (error) return fail(error.message);
    } else {
      const { error } = await supabase.from("gallery_categories").insert({ name: parsed.data.name, slug, position: 99 });
      if (error) return fail(error.code === "23505" ? "Já existe uma categoria com esse nome." : error.message);
    }
    return done("/admin/galeria", "Categoria salva.");
  }) as Promise<ActionState>;
}

export async function deleteGalleryCategoryAction(fd: FormData) {
  const { supabase } = await requireAdminAction();
  await supabase.from("gallery_categories").delete().eq("id", uuid.parse(str(fd, "id")));
  revalidatePath("/admin", "layout");
}

/* ------------------------------ Avaliações ------------------------------- */
export async function saveReviewAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const { supabase } = await requireAdminAction();
    const parsed = reviewInputSchema.safeParse({
      author_name: str(fd, "author_name"),
      rating: intOrNull(fd, "rating"),
      body: str(fd, "body"),
      source: str(fd, "source"),
      source_url: str(fd, "source_url"),
      review_date: str(fd, "review_date"),
      status: str(fd, "status") || "pending",
      active: bool(fd, "active"),
    });
    if (!parsed.success) return fail(zodMessage(parsed.error));
    if (!bool(fd, "confirm_real")) {
      return fail("Confirme que o depoimento é real e foi autorizado pelo cliente.");
    }
    const id = str(fd, "id");
    if (id) {
      const { error } = await supabase.from("reviews").update(parsed.data).eq("id", uuid.parse(id));
      if (error) return fail(error.message);
      return done("/admin/avaliacoes", "Avaliação atualizada (rascunho).");
    }
    const { error } = await supabase.from("reviews").insert(parsed.data);
    if (error) return fail(error.message);
    return done("/admin/avaliacoes", "Avaliação cadastrada (rascunho).");
  }) as Promise<ActionState>;
}

export async function setReviewStateAction(fd: FormData) {
  const { supabase } = await requireAdminAction();
  const id = uuid.parse(str(fd, "id"));
  const op = str(fd, "op");
  const patch =
    op === "approve" ? { status: "approved" } :
    op === "unapprove" ? { status: "pending" } :
    op === "activate" ? { active: true } :
    op === "deactivate" ? { active: false } : null;
  if (op === "delete") await supabase.from("reviews").delete().eq("id", id);
  else if (patch) await supabase.from("reviews").update(patch).eq("id", id);
  revalidatePath("/admin", "layout");
}

/* ------------------------------- Ordenação ------------------------------- */
const REORDERABLE = ["services", "gallery_items", "reviews", "gallery_categories"] as const;

export async function moveItemAction(fd: FormData) {
  const { supabase } = await requireAdminAction();
  const table = z.enum(REORDERABLE).parse(str(fd, "table"));
  const id = uuid.parse(str(fd, "id"));
  const dir = str(fd, "dir") === "up" ? -1 : 1;
  const scope = str(fd, "scope"); // ex.: categoria do serviço
  let q = supabase.from(table).select("id, position").order("position").order("id");
  if (table === "services" && scope) q = q.eq("category", scope);
  const { data } = await q;
  const list = (data ?? []) as { id: string; position: number }[];
  const i = list.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  // Renumera para manter posições únicas e estáveis.
  await Promise.all(
    list.map((r, idx) => supabase.from(table).update({ position: idx + 1 }).eq("id", r.id)),
  );
  revalidatePath("/admin", "layout");
}

/* ---------------------------- Configurações ------------------------------ */
export async function saveSettingsAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const { supabase } = await requireAdminAction();
    const hours = [0, 1, 2, 3, 4, 5, 6]
      .map((i) => ({
        label: str(fd, `hours.${i}.label`),
        days: DAY_CODES.filter((d) => bool(fd, `hours.${i}.day.${d}`)),
        opens: str(fd, `hours.${i}.opens`),
        closes: str(fd, `hours.${i}.closes`),
      }))
      .filter((h) => h.label.trim() !== "");
    const social = [0, 1, 2, 3]
      .map((i) => ({ label: str(fd, `social.${i}.label`), url: str(fd, `social.${i}.url`) }))
      .filter((l) => l.label.trim() !== "" || l.url.trim() !== "");
    const parsed = settingsSchema.safeParse({
      businessName: str(fd, "businessName"),
      whatsappNumber: str(fd, "whatsappNumber").replace(/\D/g, ""),
      whatsappDisplay: str(fd, "whatsappDisplay"),
      instagramHandle: str(fd, "instagramHandle").replace(/^@/, ""),
      cashbarberUrl: str(fd, "cashbarberUrl"),
      address: {
        street: str(fd, "address.street"),
        number: str(fd, "address.number"),
        complement: str(fd, "address.complement"),
        district: str(fd, "address.district"),
        city: str(fd, "address.city"),
        state: str(fd, "address.state").toUpperCase(),
        postalCode: str(fd, "address.postalCode"),
        confirmed: bool(fd, "address.confirmed"),
      },
      googleBusinessUrl: str(fd, "googleBusinessUrl"),
      hours,
      socialLinks: social,
      seo: { title: str(fd, "seo.title"), description: str(fd, "seo.description") },
    });
    if (!parsed.success) return fail(zodMessage(parsed.error));
    if (parsed.data.address.confirmed && !parsed.data.address.street) {
      return fail("Para marcar o endereço como confirmado, preencha a rua.");
    }
    const { error } = await supabase.from("site_settings").upsert({ id: 1, data: parsed.data });
    if (error) return fail(error.message);
    return done("/admin/configuracoes", "Configurações salvas (rascunho).");
  }) as Promise<ActionState>;
}

/* ------------------------- Conteúdo das seções --------------------------- */
export async function saveSectionAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const { supabase } = await requireAdminAction();
    const key = z.enum(SECTION_KEYS).parse(str(fd, "key")) as SectionKey;
    const { data: current } = await supabase.from("content_sections").select("data").eq("key", key).maybeSingle();
    let image = (current?.data as { image?: string | null } | undefined)?.image ?? null;
    const upload = await maybeUpload(supabase, fd, "sections");
    if (upload) image = upload.path;
    if (bool(fd, "remove_image")) image = null;
    const parsed = sectionSchema.safeParse({
      visible: key === "hero" ? true : bool(fd, "visible"),
      eyebrow: str(fd, "eyebrow"),
      title: str(fd, "title"),
      subtitle: str(fd, "subtitle"),
      body: str(fd, "body"),
      ctaLabel: str(fd, "ctaLabel"),
      secondaryCtaLabel: str(fd, "secondaryCtaLabel"),
      image,
      imageAlt: str(fd, "imageAlt"),
    });
    if (!parsed.success) return fail(zodMessage(parsed.error));
    if (parsed.data.image && parsed.data.imageAlt.length < 3) {
      return fail("Descreva a imagem (texto alternativo). Se for ilustração, indique que é conceitual.");
    }
    const { error } = await supabase.from("content_sections").upsert({ key, data: parsed.data });
    if (error) return fail(error.message);
    return done("/admin/editor", "Rascunho salvo. Confira a pré-visualização.");
  }) as Promise<ActionState>;
}
