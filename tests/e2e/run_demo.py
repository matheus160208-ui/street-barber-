"""Verifica a demonstração privada (servidor iniciado com DEMO_MODE=true).
Uso: python tests/e2e/run_demo.py URL SENHA_DE_TESTE"""
import sys
from playwright.sync_api import sync_playwright

BASE, PASSWORD = sys.argv[1].rstrip("/"), sys.argv[2]
fails = []


def ok(cond, msg):
    print(("OK   " if cond else "FALHA"), msg)
    if not cond:
        fails.append(msg)


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context()
    page = ctx.new_page()

    r = page.goto(BASE + "/")
    ok("Demonstração privada" in page.content() and "MAIS QUE BARBEARIA" not in page.content(), "home exige senha (conteúdo não exposto)")
    ok("noindex" in (r.headers.get("x-robots-tag") or ""), "cabeçalho noindex")
    ok("Disallow: /" in page.request.get(BASE + "/robots.txt").text(), "robots.txt bloqueia tudo")
    ok(page.request.get(BASE + "/admin/login").status == 404, "painel bloqueado na demo")

    page.fill("input[name=password]", "senha-errada")
    page.click("button[type=submit]")
    ok("Senha incorreta" in page.content(), "senha errada recusada")

    page.fill("input[name=password]", PASSWORD)
    page.click("button[type=submit]")
    page.wait_for_load_state("networkidle")
    ok("MAIS QUE BARBEARIA" in page.content(), "senha correta libera a navegação")
    cookie = next((c for c in ctx.cookies() if c["name"] == "street_demo"), None)
    ok(bool(cookie and cookie["httpOnly"]), "cookie httpOnly")
    ok(page.request.get(BASE + "/admin").status == 404, "painel segue bloqueado após login da demo")

    forged = b.new_context()
    forged.add_cookies([{"name": "street_demo", "value": "9999999999.forjado", "url": BASE}])
    fp = forged.new_page()
    fp.goto(BASE + "/")
    ok("MAIS QUE BARBEARIA" not in fp.content(), "cookie forjado recusado")
    b.close()

sys.exit(1 if fails else 0)
