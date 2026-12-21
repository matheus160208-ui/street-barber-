import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createPublicClient } from "@/lib/supabase/server";
import { lockoutRemainingMs } from "@/lib/rate-limit-policy";

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

function keyHash(scope: string, value: string): string {
  const pepper = process.env.RATE_LIMIT_PEPPER ?? "";
  // Obrigatório: sem ele, qualquer um calcularia o hash de um e-mail e poderia bloquear a conta.
  if (pepper.length < 32) throw new Error("Defina RATE_LIMIT_PEPPER (32+ caracteres aleatórios) nas variáveis de ambiente.");
  return createHash("sha256").update(`${scope}|${pepper}|${value.toLowerCase()}`).digest("hex");
}

/** Chaves verificadas: por e-mail (evita força bruta distribuída) e por IP. */
export async function loginKeys(email: string) {
  const ip = await clientIp();
  return [keyHash("email", email), keyHash("ip", ip)];
}

type Attempt = { key_hash: string; success: boolean; at: string };

/**
 * Consulta e registro passam por funções do banco (recent_login_attempts /
 * record_login_attempts): o site não precisa da chave secreta do Supabase.
 */
export async function checkLockout(keys: string[]): Promise<number> {
  const db = createPublicClient();
  const { data, error } = await db.rpc("recent_login_attempts", { p_keys: keys });
  if (error) throw new Error("Falha ao verificar tentativas de login");
  const rows = (data ?? []) as Attempt[];
  let worst = 0;
  for (const key of keys) {
    const attempts = rows
      .filter((r) => r.key_hash === key)
      .map((r) => ({ success: r.success, at: new Date(r.at) }));
    worst = Math.max(worst, lockoutRemainingMs(attempts));
  }
  return worst;
}

export async function recordAttempt(keys: string[], success: boolean) {
  const db = createPublicClient();
  const { error } = await db.rpc("record_login_attempts", { p_keys: keys, p_success: success });
  if (error) throw new Error("Falha ao registrar tentativa de login");
}
