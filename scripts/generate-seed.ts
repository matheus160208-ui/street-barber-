/* Gera supabase/seed.sql a partir de src/lib/site/defaults.ts (fonte única do conteúdo inicial).
   Uso: npm run db:seed:generate */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_GALLERY_CATEGORIES,
  DEFAULT_PLANS,
  DEFAULT_SECTIONS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from "../src/lib/site/defaults.ts";

const q = (v: unknown) =>
  v === null || v === undefined ? "null" : typeof v === "number" ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const j = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;

const lines: string[] = [
  "-- GERADO por scripts/generate-seed.ts — não edite à mão.",
  "-- Conteúdo inicial: apenas dados fornecidos pelo cliente. Idempotente (não sobrescreve edições).",
  "",
  `insert into public.site_settings (id, data) values (1, ${j(DEFAULT_SETTINGS)}) on conflict (id) do nothing;`,
  "",
];
for (const [key, data] of Object.entries(DEFAULT_SECTIONS)) {
  lines.push(`insert into public.content_sections (key, data) values (${q(key)}, ${j(data)}) on conflict (key) do nothing;`);
}
lines.push("");
for (const p of DEFAULT_PLANS) {
  lines.push(
    `insert into public.plans (family, modality, name, price_cents, conditions, position) values (${q(p.family)}, ${q(p.modality)}, ${q(p.name)}, ${p.price_cents}, ${q(p.conditions)}, ${p.position}) on conflict (family, modality) do nothing;`,
  );
}
lines.push("");
lines.push("-- Serviços conhecidos (preço e duração a confirmar no painel). Só insere se a tabela estiver vazia.");
lines.push("do $$ begin");
lines.push("  if not exists (select 1 from public.services) then");
DEFAULT_SERVICES.forEach((s, i) => {
  lines.push(
    `    insert into public.services (category, name, position) values (${q(s.category)}, ${q(s.name)}, ${i + 1});`,
  );
});
lines.push("  end if;");
lines.push("end $$;");
lines.push("");
DEFAULT_GALLERY_CATEGORIES.forEach((c, i) => {
  lines.push(
    `insert into public.gallery_categories (name, slug, position) values (${q(c.name)}, ${q(c.slug)}, ${i + 1}) on conflict (slug) do nothing;`,
  );
});
lines.push("");

const out = fileURLToPath(new URL("../supabase/seed.sql", import.meta.url));
writeFileSync(out, lines.join("\n"), "utf8");
console.log(`seed gerado: ${out}`);
