import { test } from "node:test";
import assert from "node:assert/strict";
import { resolvePublished } from "../../src/lib/site/published.ts";
import { DEFAULT_PLANS } from "../../src/lib/site/defaults.ts";

test("banco fora do ar: o site usa o conteúdo inicial em vez de quebrar", () => {
  const site = resolvePublished({ data: null, error: { message: "project paused" } });
  assert.equal(site.source, "fallback");
  assert.equal(site.plans.length, DEFAULT_PLANS.length);
  assert.equal(site.releaseId, null);
});

test("sem nenhuma publicação: conteúdo inicial", () => {
  const site = resolvePublished({ data: null, error: null });
  assert.equal(site.source, "defaults");
});

test("com publicação: usa a versão publicada", () => {
  const site = resolvePublished({
    data: {
      id: 7,
      published_at: "2026-12-21T12:00:00Z",
      snapshot: { sections: { hero: { title: "TÍTULO PUBLICADO" } } },
    },
    error: null,
  });
  assert.equal(site.source, "release");
  assert.equal(site.releaseId, 7);
  assert.equal(site.sections.hero.title, "TÍTULO PUBLICADO");
});
