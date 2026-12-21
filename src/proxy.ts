import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { verifyDemoToken } from "@/lib/demo-crypto";
import { DEMO_COOKIE, demoExpiresAt, isDemoMode } from "@/lib/demo-config";

const IDLE_COOKIE = "street_admin_seen";
const PUBLIC_ADMIN_PATHS =["/admin/login", "/admin/recuperar-senha", "/admin/nova-senha"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isDemoMode()) return demoGate(request);

  if (pathname.startsWith("/admin")) return adminSession(request);
  return NextResponse.next();
}

/* -------------------------- Demonstração privada -------------------------- */
async function demoGate(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const noindex = (res: NextResponse) => {
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res;
  };

  // Painel e rotas de autenticação ficam indisponíveis na demonstração.
  if (pathname.startsWith("/admin") || pathname.startsWith("/auth")) {
    return noindex(new NextResponse("Não disponível na demonstração.", { status: 404 }));
  }
  if (pathname === "/robots.txt") {
    return noindex(
      new NextResponse("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } }),
    );
  }
  if (pathname === "/demo-acesso" || pathname === "/api/demo-acesso") {
    return noindex(NextResponse.next());
  }

  const expires = demoExpiresAt();
  const secret = process.env.DEMO_COOKIE_SECRET ?? "";
  const expired = !expires || expires.getTime() <= Date.now();
  const valid =
    !expired && (await verifyDemoToken(request.cookies.get(DEMO_COOKIE)?.value, secret));
  if (valid) return noindex(NextResponse.next());

  const url = request.nextUrl.clone();
  url.pathname = "/demo-acesso";
  url.search = expired ? "?expirada=1" : "";
  return noindex(NextResponse.rewrite(url));
}

/* -------------------------- Sessão do painel ----------------------------- */
async function adminSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let response = NextResponse.next({ request });
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        response.headers.set("X-Robots-Tag", "noindex, nofollow");
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  // Renova o token se necessário e valida a assinatura do JWT.
  const { data } = await supabase.auth.getClaims();
  const isPublic = PUBLIC_ADMIN_PATHS.some((p) => request.nextUrl.pathname.startsWith(p));
  const toLogin = (search = "") => {
    const login = request.nextUrl.clone();
    login.pathname = "/admin/login";
    login.search = search;
    const redirect = NextResponse.redirect(login);
    redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redirect;
  };
  if (!data?.claims && !isPublic) return toLogin();

  // Encerramento por inatividade (padrão 120 min).
  if (data?.claims) {
    const idleMs = Number(process.env.ADMIN_IDLE_MINUTES ?? 120) * 60_000;
    const last = Number(request.cookies.get(IDLE_COOKIE)?.value ?? 0);
    if (last && Date.now() - last > idleMs) {
      await supabase.auth.signOut({ scope: "local" });
      const res = toLogin("?expirou=1");
      for (const c of response.cookies.getAll()) res.cookies.set(c);
      res.cookies.delete(IDLE_COOKIE);
      return res;
    }
    response.cookies.set(IDLE_COOKIE, String(Date.now()), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|.*\\.(?:png|jpg|jpeg|svg|webp|avif|ico|woff2?)$).*)"],
};
