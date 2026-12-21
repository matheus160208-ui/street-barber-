"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { SITE_URL, isSupabaseConfigured } from "@/lib/env";
import { createSessionClient } from "@/lib/supabase/server";
import { checkLockout, loginKeys, recordAttempt } from "@/lib/rate-limit";
import { fail, ok, str, type ActionState } from "@/lib/admin/form";
import { requireAdminAction } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo-config";

const GENERIC_LOGIN_ERROR = "E-mail ou senha inválidos.";
const PASSWORD_MIN = 12;

const credentials = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export async function loginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured || isDemoMode()) return fail("Painel indisponível neste ambiente.");
  const parsed = credentials.safeParse({ email: str(fd, "email"), password: str(fd, "password") });
  if (!parsed.success) return fail(GENERIC_LOGIN_ERROR);
  const { email, password } = parsed.data;

  const keys = await loginKeys(email);
  const lockedMs = await checkLockout(keys);
  if (lockedMs > 0) {
    const min = Math.ceil(lockedMs / 60_000);
    return fail(`Muitas tentativas. Aguarde ${min} minuto${min > 1 ? "s" : ""} e tente novamente.`);
  }

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    await recordAttempt(keys, false);
    return fail(GENERIC_LOGIN_ERROR);
  }
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut({ scope: "local" });
    await recordAttempt(keys, false);
    return fail(GENERIC_LOGIN_ERROR);
  }
  await recordAttempt(keys, true);
  redirect("/admin");
}

export async function logoutAction(fd: FormData) {
  const supabase = await createSessionClient();
  const everywhere = fd.get("scope") === "global";
  await supabase.auth.signOut({ scope: everywhere ? "global" : "local" });
  redirect("/admin/login?saiu=1");
}

export async function requestPasswordResetAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const generic = ok("Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.");
  if (!isSupabaseConfigured || isDemoMode()) return fail("Indisponível neste ambiente.");
  const email = z.string().trim().toLowerCase().email().safeParse(str(fd, "email"));
  if (!email.success) return fail("Informe um e-mail válido.");

  const keys = await loginKeys(`reset:${email.data}`);
  if ((await checkLockout(keys)) > 0) return generic;
  await recordAttempt(keys, false); // conta pedidos para limitar abuso

  const supabase = await createSessionClient();
  await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${SITE_URL}/auth/confirm?next=/admin/nova-senha`,
  });
  return generic;
}

const newPassword = z
  .object({
    password: z
      .string()
      .min(PASSWORD_MIN, `A senha precisa de pelo menos ${PASSWORD_MIN} caracteres.`)
      .max(128)
      .refine((p) => /[a-zA-Z]/.test(p) && /\d/.test(p), "Use letras e números."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "As senhas não conferem.", path: ["confirm"] });

/** Definir senha após convite/recuperação (exige a sessão criada pelo link). */
export async function setNewPasswordAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = newPassword.safeParse({ password: str(fd, "password"), confirm: str(fd, "confirm") });
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Senha inválida.");
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return fail("Link expirado. Solicite um novo em “Esqueci minha senha”.");
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return fail("Não foi possível salvar a senha. Tente uma senha diferente.");
  // Encerra outras sessões após troca de senha.
  await supabase.auth.signOut({ scope: "others" });
  redirect("/admin");
}

/** Troca de senha dentro do painel. */
export async function changePasswordAction(prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdminAction();
  return setNewPasswordAction(prev, fd);
}
