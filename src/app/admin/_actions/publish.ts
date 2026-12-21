"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdminAction } from "@/lib/auth";
import { fail, ok, str, type ActionState } from "@/lib/admin/form";
import { cleanupUnusedMedia } from "@/lib/admin/media";
import { buildDraftSnapshot, SITE_TAG } from "@/lib/site/data";

/** Publica o rascunho atual: grava snapshot e invalida o cache do site público. */
export async function publishAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const { supabase, userId } = await requireAdminAction();
    const note = str(fd, "note").trim().slice(0, 200) || null;
    const snapshot = await buildDraftSnapshot(supabase);
    const { error } = await supabase
      .from("releases")
      .insert({ snapshot, note, published_by: userId });
    if (error) return fail(`Falha ao publicar: ${error.message}`);
    updateTag(SITE_TAG);
    revalidatePath("/", "layout");
    const { removed } = await cleanupUnusedMedia(supabase);
    return ok(
      `Publicado! O site já mostra a nova versão.${removed ? ` ${removed} arquivo(s) sem uso removido(s).` : ""}`,
    );
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Erro ao publicar.");
  }
}

/** Republica uma versão anterior (reverte o site público sem mexer no rascunho). */
export async function republishAction(fd: FormData) {
  const { supabase, userId } = await requireAdminAction();
  const id = z.coerce.number().int().positive().parse(str(fd, "id"));
  const { data, error } = await supabase.from("releases").select("snapshot, published_at").eq("id", id).single();
  if (error || !data) throw new Error("Versão não encontrada.");
  const when = new Date(data.published_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  await supabase
    .from("releases")
    .insert({ snapshot: data.snapshot, note: `Republicação da versão #${id} (${when})`, published_by: userId });
  updateTag(SITE_TAG);
  revalidatePath("/", "layout");
}
