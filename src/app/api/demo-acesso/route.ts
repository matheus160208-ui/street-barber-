import { NextResponse, type NextRequest } from "next/server";
import { signDemoToken, verifyDemoPassword } from "@/lib/demo-crypto";
import { DEMO_COOKIE, demoExpiresAt, isDemoMode } from "@/lib/demo-config";

/* Limite simples em memória por instância (complementa o custo do PBKDF2). */
const attempts = new Map<string, { n: number; until: number }>();
const MAX = 8;
const WINDOW_MS = 10 * 60_000;

export async function POST(request: NextRequest) {
  const back = (q: string) => NextResponse.redirect(new URL(`/demo-acesso?${q}`, request.url), 303);
  const hash = process.env.DEMO_PASSWORD_HASH ?? "";
  const secret = process.env.DEMO_COOKIE_SECRET ?? "";
  const expires = demoExpiresAt();
  if (!isDemoMode() || !hash || secret.length < 32 || !expires) return back("erro=indisponivel");
  if (expires.getTime() <= Date.now()) return back("expirada=1");

  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "?";
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.until > now && entry.n >= MAX) return back("erro=limite");

  const form = await request.formData();
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!(await verifyDemoPassword(password, hash))) {
    const next = entry && entry.until > now ? { n: entry.n + 1, until: entry.until } : { n: 1, until: now + WINDOW_MS };
    attempts.set(ip, next);
    return back("erro=senha");
  }
  attempts.delete(ip);

  const maxAge = Math.min(expires.getTime(), now + 7 * 24 * 3600_000);
  const token = await signDemoToken(maxAge / 1000, secret);
  const res = NextResponse.redirect(new URL("/", request.url), 303);
  res.cookies.set(DEMO_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(maxAge),
  });
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
