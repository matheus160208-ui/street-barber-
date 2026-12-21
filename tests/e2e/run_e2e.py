"""Testes de navegador (Playwright/Chromium) — desktop e celular.

Uso: com o site rodando (npm run build && npm start), execute:
    python tests/e2e/run_e2e.py [URL]   (padrão http://localhost:3000)
Capturas vão para artifacts/screenshots/.
"""
import json
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000").rstrip("/")
OUT = Path(__file__).resolve().parents[2] / "artifacts" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
CASH = "https://cashbarber.com.br/streetcompanybarbearia/login"
results: list[tuple[str, bool, str]] = []


def address_confirmed(page):
    """O site mostra o endereço só quando confirmado; senão pede o endereço pelo WhatsApp."""
    text = page.locator("#localizacao address").inner_text()
    return "pelo WhatsApp" not in text


def check(name, fn):
    try:
        fn()
        results.append((name, True, ""))
    except Exception as e:  # noqa: BLE001
        results.append((name, False, str(e).splitlines()[0][:300]))


def site_checks(page, label, mobile):
    errors: list[str] = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE + "/", wait_until="networkidle")

    def intro():
        skip = page.get_by_role("button", name="Pular abertura")
        expect(skip).to_be_visible()
        page.wait_for_timeout(1400)
        page.screenshot(path=str(OUT / f"{label}-01-abertura.png"))
        skip.click()
        expect(page.locator(".intro")).to_have_count(0, timeout=3000)
    check(f"[{label}] abertura aparece e pode ser pulada", intro)

    def hero():
        h1 = page.locator("h1")
        expect(h1).to_contain_text("MAIS QUE BARBEARIA.")
        expect(h1).to_contain_text("UMA EXPERIÊNCIA STREET.")
        expect(page.get_by_role("link", name="AGENDAR HORÁRIO").first).to_be_visible()
        expect(page.get_by_role("link", name="CONHECER OS PLANOS")).to_be_visible()
        page.wait_for_timeout(1200)
        page.screenshot(path=str(OUT / f"{label}-02-home.png"))
    check(f"[{label}] home com título e botões", hero)

    def booking_links():
        hrefs = page.eval_on_selector_all("a[href*='cashbarber']", "els => els.map(e => e.href)")
        assert len(hrefs) >= 4, f"poucos links de agendamento: {len(hrefs)}"
        assert all(h == CASH for h in hrefs), f"link divergente: {set(hrefs)}"
    check(f"[{label}] todos os agendamentos vão ao CashBarber", booking_links)

    def whatsapp():
        hrefs = page.eval_on_selector_all("a[href*='wa.me']", "els => els.map(e => e.href)")
        assert hrefs and all(h.startswith("https://wa.me/5544999117528") for h in hrefs)
        plan_links = [h for h in hrefs if "plano" in h.lower()]
        assert len(plan_links) >= 6, "CTAs de planos sem mensagem contextual"
        ig = page.eval_on_selector_all("a[href*='instagram.com']", "els => els.map(e => e.href)")
        assert ig and all("streetcompanybarbearia" in h for h in ig)
    check(f"[{label}] WhatsApp com mensagem e Instagram", whatsapp)

    def plans():
        cards = page.locator(".plan-card")
        expect(cards).to_have_count(6)
        text = " ".join(cards.all_inner_texts())
        for price in ["R$ 89,90", "R$ 169,90", "R$ 74,90", "R$ 154,90"]:
            assert price in text, f"preço ausente {price}"
        expect(page.locator(".compare__table tbody tr")).to_have_count(6)
        expect(page.get_by_role("link", name=re.compile("QUERO FAZER PARTE DA STREET")).first).to_be_attached()
        page.locator("#planos").scroll_into_view_if_needed()
        page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / f"{label}-04-planos.png"))
        if not mobile:
            sec = page.locator("#planos")
            box = sec.bounding_box()
            page.evaluate(f"window.scrollTo(0, {box['y']} + window.scrollY + ({box['height']} - innerHeight) * 0.55)")
            page.wait_for_timeout(900)
            page.screenshot(path=str(OUT / f"{label}-05-planos-week.png"))
        page.locator("#comparar-planos").scroll_into_view_if_needed()
        page.wait_for_timeout(1200)
        page.screenshot(path=str(OUT / f"{label}-06-comparacao.png"))
    check(f"[{label}] seis planos corretos + comparação", plans)

    def services():
        page.locator("#servicos").scroll_into_view_if_needed()
        tabs = page.get_by_role("tab")
        assert tabs.count() >= 1
        tabs.first.focus()
        page.keyboard.press("ArrowRight")
        expect(tabs.nth(1)).to_have_attribute("aria-selected", "true")
        page.wait_for_timeout(1000)
        page.screenshot(path=str(OUT / f"{label}-03-servicos.png"))
    check(f"[{label}] abas de serviços por teclado", services)

    def menu():
        page.evaluate("window.scrollTo(0,0)")
        toggle = page.locator(".menu-toggle")
        toggle.click()
        dialog = page.get_by_role("dialog", name="Menu")
        expect(dialog).to_be_visible()
        page.wait_for_timeout(800)
        page.screenshot(path=str(OUT / f"{label}-07-menu.png"))
        page.keyboard.press("Escape")
        expect(dialog).to_be_hidden()
        assert page.evaluate("document.activeElement.classList.contains('menu-toggle')")
    check(f"[{label}] menu em tela cheia abre/fecha (Esc)", menu)

    def sections_shots():
        for i, sid in enumerate(["galeria", "avaliacoes", "localizacao", "contato"], start=8):
            page.locator(f"#{sid}").scroll_into_view_if_needed()
            page.wait_for_timeout(1100)
            page.screenshot(path=str(OUT / f"{label}-{i:02d}-{sid}.png"))
        # O mapa nunca carrega sozinho (só com clique). Endereço confirmado → texto + rota + botão do mapa;
        # não confirmado → nada disso.
        assert page.locator("iframe[src*='google.com/maps']").count() == 0
        routes = page.locator("a[href*='maps/dir']").count()
        if address_confirmed(page):
            assert routes == 1, "endereço confirmado deve ter botão de rota"
            assert page.locator("#localizacao").get_by_role("button", name="Carregar mapa").count() == 1
        else:
            assert routes == 0, "endereço não confirmado não pode ter rota"
    check(f"[{label}] localização conforme o endereço confirmado", sections_shots)

    def jsonld():
        data = json.loads(page.locator("script[type='application/ld+json']").inner_text())
        assert data["@type"] == "HairSalon"
        if address_confirmed(page):
            assert data["address"]["streetAddress"], "endereço confirmado deve ir ao JSON-LD"
        else:
            assert "address" not in data, "endereço não confirmado não deve ir ao JSON-LD"
        assert len(data["hasOfferCatalog"]["itemListElement"]) == 6
    check(f"[{label}] dados estruturados", jsonld)

    def layout():
        overflow = page.evaluate("document.documentElement.scrollWidth - innerWidth")
        assert overflow <= 1, f"rolagem horizontal indevida: {overflow}px"
        if mobile:
            expect(page.locator(".fab")).to_be_visible()
    check(f"[{label}] layout sem estouro horizontal", layout)

    def no_errors():
        relevant = [e for e in errors if "favicon" not in e]
        assert not relevant, relevant[:3]
    check(f"[{label}] sem erros no console", no_errors)


with sync_playwright() as p:
    browser = p.chromium.launch()

    desktop = browser.new_context(viewport={"width": 1440, "height": 900})
    site_checks(desktop.new_page(), "desktop", mobile=False)
    desktop.close()

    mobile = browser.new_context(
        viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True
    )
    site_checks(mobile.new_page(), "mobile", mobile=True)
    mobile.close()

    reduced = browser.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce")
    rp = reduced.new_page()
    rp.goto(BASE + "/")

    def reduced_motion():
        rp.wait_for_timeout(2200)
        assert rp.locator(".intro").count() == 0, "abertura deve encerrar rápido com movimento reduzido"
    check("[reduzido] abertura curta com prefers-reduced-motion", reduced_motion)
    reduced.close()

    ctx = browser.new_context()
    page = ctx.new_page()

    def seo_files():
        r = page.request.get(BASE + "/robots.txt")
        assert r.ok and "Disallow: /admin" in r.text()
        s = page.request.get(BASE + "/sitemap.xml")
        assert s.ok and "<urlset" in s.text()
        og = page.request.get(BASE + "/opengraph-image")
        assert og.ok and og.headers["content-type"].startswith("image/png")
    check("robots.txt, sitemap.xml e imagem social", seo_files)

    def admin_protected():
        for path in ["/admin", "/admin/servicos", "/admin/preview", "/admin/historico"]:
            page.goto(BASE + path)
            page.wait_for_url(re.compile(r"/admin/login"), timeout=10000)
        r = page.request.get(BASE + "/admin/servicos", max_redirects=0)
        assert r.status in (200, 307, 308) and "noindex" in (r.headers.get("x-robots-tag") or ""), r.status
        page.screenshot(path=str(OUT / "desktop-20-login.png"))
    check("rotas do painel exigem login", admin_protected)
    ctx.close()
    browser.close()

failed = [r for r in results if not r[1]]
for name, ok, msg in results:
    print(("OK   " if ok else "FALHA"), name, ("— " + msg if msg else ""))
print(f"\n{len(results) - len(failed)}/{len(results)} verificações passaram. Capturas em {OUT}")
sys.exit(1 if failed else 0)
