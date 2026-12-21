import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatAddress,
  formatDuration,
  formatPrice,
  isAddressPublishable,
  parsePriceToCents,
  planInterestMessage,
  whatsappLink,
} from "../../src/lib/site/links.ts";
import { DEFAULT_PLANS, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "../../src/lib/site/defaults.ts";
import { lockoutRemainingMs, MAX_FAILURES } from "../../src/lib/rate-limit-policy.ts";

test("os seis planos têm exatamente os valores informados", () => {
  const map = Object.fromEntries(DEFAULT_PLANS.map((p) => [`${p.family}:${p.modality}`, p.price_cents]));
  assert.deepEqual(map, {
    "unlimited:corte": 8990,
    "unlimited:barba": 8990,
    "unlimited:corte_barba": 16990,
    "week:corte": 7490,
    "week:barba": 7490,
    "week:corte_barba": 15490,
  });
  assert.equal(formatPrice(16990), "R$ 169,90");
  assert.equal(formatPrice(7490), "R$ 74,90");
});

test("condições dos planos não inventam benefícios", () => {
  for (const p of DEFAULT_PLANS) {
    assert.equal(p.description, null);
    assert.equal(p.period_label, null);
  }
  assert.match(DEFAULT_PLANS.find((p) => p.family === "week")!.conditions!, /segunda a quarta/);
});

test("serviços iniciais não têm preço/duração inventados", () => {
  for (const s of DEFAULT_SERVICES) {
    assert.equal(s.price_cents, null);
    assert.equal(s.duration_minutes, null);
  }
});

test("contatos e agendamento corretos", () => {
  assert.equal(DEFAULT_SETTINGS.cashbarberUrl, "https://cashbarber.com.br/streetcompanybarbearia/login");
  assert.equal(DEFAULT_SETTINGS.whatsappNumber, "5544999117528");
  assert.equal(DEFAULT_SETTINGS.instagramHandle, "streetcompanybarbearia");
  assert.equal(DEFAULT_SETTINGS.address.confirmed, false);
  assert.deepEqual(
    DEFAULT_SETTINGS.hours.map((h) => [h.days.join(","), h.opens, h.closes]),
    [
      ["Mo,Tu,We,Th,Fr", "09:00", "20:00"],
      ["Sa", "09:00", "19:00"],
    ],
  );
});

test("link do WhatsApp codifica a mensagem", () => {
  const url = whatsappLink("(44) 99911-7528", planInterestMessage("Street Week Corte", "R$ 74,90"));
  assert.ok(url.startsWith("https://wa.me/44999117528?text="));
  assert.equal(whatsappLink("5544999117528"), "https://wa.me/5544999117528");
  const text = decodeURIComponent(new URL(whatsappLink("5544999117528", "Olá & bem-vindo + 100%")).search.slice(6));
  assert.equal(text, "Olá & bem-vindo + 100%");
});

test("endereço só é publicável quando confirmado", () => {
  const a = { ...DEFAULT_SETTINGS.address };
  assert.equal(isAddressPublishable(a), false);
  assert.equal(isAddressPublishable({ ...a, street: "Rua X", confirmed: false }), false);
  assert.equal(isAddressPublishable({ ...a, street: "Rua X", number: "10", confirmed: true }), true);
  assert.equal(formatAddress({ ...a, street: "Rua X", number: "10" }), "Rua X, 10, Umuarama - PR");
});

test("conversão de preço", () => {
  assert.equal(parsePriceToCents("89,90"), 8990);
  assert.equal(parsePriceToCents("R$ 1.089,90"), 108990);
  assert.equal(parsePriceToCents("45"), 4500);
  assert.equal(parsePriceToCents("45.5"), 4550);
  assert.equal(parsePriceToCents(""), null);
  assert.ok(Number.isNaN(parsePriceToCents("abc")));
  assert.equal(formatDuration(45), "45 min");
  assert.equal(formatDuration(90), "1h30");
  assert.equal(formatDuration(null), null);
});

test("limite de tentativas de login", () => {
  const now = new Date("2026-12-21T12:00:00Z");
  const fail = (minAgo: number) => ({ success: false, at: new Date(now.getTime() - minAgo * 60_000) });
  assert.equal(lockoutRemainingMs([fail(1), fail(2), fail(3), fail(4)], now), 0);
  const five = [fail(1), fail(2), fail(3), fail(4), fail(5)];
  assert.ok(lockoutRemainingMs(five, now) > 0);
  assert.equal(five.length, MAX_FAILURES);
  // sucesso recente zera
  assert.equal(lockoutRemainingMs([{ success: true, at: now }, ...five], now), 0);
  // falhas antigas não contam
  assert.equal(lockoutRemainingMs([fail(20), fail(21), fail(22), fail(23), fail(24)], now), 0);
});
