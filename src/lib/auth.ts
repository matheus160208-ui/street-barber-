import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createSessionClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/demo-config";

export type AdminContext = {
  supabase: Awaited<ReturnType<typeof createSessionClient>>;
  userId: string;
  email: string | null;
};

/** Retorna o contexto do administrador ou null. Valida o JWT no servidor (getClaims). */
export async function getAdmin(): Promise<AdminContext | null> {
  if (!isSupabaseConfigured || isDemoMode()) return null;
  // A validação do login lê o relógio (expiração do token): só na hora do pedido.
  await connection();
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isAdmin !== true) return null;
  return {
    supabase,
    userId: data.claims.sub,
    email: (data.claims.email as string | undefined) ?? null,
  };
}

/** Para páginas do painel: redireciona ao login se não autenticado. */
export async function requireAdminPage(): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** Para Server Actions: lança erro (nunca confia no cliente). */
export async function requireAdminAction(): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) throw new Error("Não autorizado");
  return admin;
}
