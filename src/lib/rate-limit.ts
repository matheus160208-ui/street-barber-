import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createSecretClient } from "@/lib/supabase/admin";
import { lockoutRemainingMs, WINDOW_MINUTES } from "@/lib/rate-limit-policy";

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
  return createHash("sha256").update(`${scope}|${pepper}|${value.toLowerCase()}`).digest("hex");
}

/** Chaves verificadas: por e-mail (evita força bruta distribuída) e por IP. */
export async function loginKeys(email: string) {
  const ip = await clientIp();
  return [keyHash("email", email), keyHash("ip", ip)];
}

export async function checkLockout(keys: string[]): Promise<number> {
  const db = createSecretClient();
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();
  let worst = 0;
  for (const key of keys) {
    const { data, error } = await db
      .from("login_attempts")
      .select("success, at")
      .eq("key_hash", key)
      .gte("at", since)
      .order("at", { ascending: false })
      .limit(20);
    if (error) throw new Error("Falha ao verificar tentativas de login");
    const ms = lockoutRemainingMs((data ?? []).map((r) => ({ success: r.success, at: new Date(r.at) })));
    worst = Math.max(worst, ms);
  }
  return worst;
}

export async function recordAttempt(keys: string[], success: boolean) {
  const db = createSecretClient();
  await db.from("login_attempts").insert(keys.map((key_hash) => ({ key_hash, success })));
  if (Math.random() < 0.05) await db.rpc("prune_login_attempts");
}
