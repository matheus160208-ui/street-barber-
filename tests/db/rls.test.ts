/* Testa a migração, o seed e as políticas RLS num PostgreSQL embutido (PGlite).
   O Supabase real tem os esquemas auth e storage; aqui criamos versões mínimas deles. */
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const root = new URL("../../", import.meta.url);
const migration = ["20261221000000_initial.sql", "20261221010000_grants.sql", "20261221020000_login_rpc.sql"]
  .map((f) => readFileSync(new URL(`supabase/migrations/${f}`, root), "utf8"))
  .join("\n");
const seed = readFileSync(new URL("supabase/seed.sql", root), "utf8");

const ADMIN = "11111111-1111-1111-1111-111111111111";
const OTHER = "22222222-2222-2222-2222-222222222222";
let db: PGlite;

const STUBS = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create schema storage;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
grant usage on schema public, storage to anon, authenticated, service_role;
`;

async function as(role: "anon" | "authenticated" | "service_role", sub: string | null, sql: string, params: unknown[] = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${sub ?? ""}', false); set role ${role};`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec("reset role;");
  }
}

before(async () => {
  db = new PGlite();
  await db.exec(STUBS);
  await db.exec(migration);
  await db.exec(`
    grant select, insert, update, delete on all tables in schema storage to authenticated;
    insert into auth.users values ('${ADMIN}', 'admin@teste.local'), ('${OTHER}', 'outro@teste.local');
    insert into public.admin_users values ('${ADMIN}');
  `);
  await db.exec(seed);
  await db.exec(seed); // idempotente
});

test("seed cria exatamente os seis planos com os valores corretos", async () => {
  const r = await db.query<{ family: string; modality: string; price_cents: number }>(
    "select family, modality, price_cents from public.plans order by position",
  );
  assert.deepEqual(
    r.rows.map((p) => `${p.family}/${p.modality}=${p.price_cents}`),
    ["unlimited/corte=8990", "unlimited/barba=8990", "unlimited/corte_barba=16990", "week/corte=7490", "week/barba=7490", "week/corte_barba=15490"],
  );
  const s = await db.query<{ n: number }>("select count(*)::int n from public.services where price_cents is null");
  assert.equal(s.rows[0].n, 3);
});

test("visitante anônimo não lê o rascunho, mas lê as publicações", async () => {
  // sem GRANT: o visitante nem consegue consultar o rascunho
  await assert.rejects(as("anon", null, "select * from public.services"), /permission denied/);
  await assert.rejects(as("anon", null, "select * from public.site_settings"), /permission denied/);
  await assert.rejects(as("anon", null, "insert into public.releases (snapshot) values ('{}')"));
  await db.exec(`insert into public.releases (snapshot, published_by) values ('{"version":1}', '${ADMIN}')`);
  const pub = await as("anon", null, "select id from public.releases");
  assert.ok(pub.rows.length >= 1);
});

test("usuário autenticado que não é admin não altera nada", async () => {
  const r = await as("authenticated", OTHER, "select * from public.plans");
  assert.equal(r.rows.length, 0);
  const upd = await as("authenticated", OTHER, "update public.plans set price_cents = 1 returning id");
  assert.equal(upd.rows.length, 0);
  await assert.rejects(
    as("authenticated", OTHER, "insert into public.services (category, name) values ('cortes', 'Invasor')"),
  );
  await assert.rejects(
    as("authenticated", OTHER, `insert into public.releases (snapshot, published_by) values ('{}', '${OTHER}')`),
  );
  const log = await as("authenticated", OTHER, "select * from public.change_log");
  assert.equal(log.rows.length, 0);
});

test("admin edita, publica e o histórico registra quem e o quê", async () => {
  const upd = await as(
    "authenticated",
    ADMIN,
    "update public.plans set price_cents = 9990 where family='unlimited' and modality='corte' returning id",
  );
  assert.equal(upd.rows.length, 1);
  await as("authenticated", ADMIN, "insert into public.services (category, name, price_cents) values ('acabamentos', 'Teste', 2500)");
  await as("authenticated", ADMIN, `insert into public.releases (snapshot, note, published_by) values ('{}', 'teste', '${ADMIN}')`);
  // admin não pode publicar em nome de outra pessoa
  await assert.rejects(
    as("authenticated", ADMIN, `insert into public.releases (snapshot, published_by) values ('{}', '${OTHER}')`),
  );
  const log = await as(
    "authenticated",
    ADMIN,
    "select entity, action, user_id::text, before->>'price_cents' b, after->>'price_cents' a from public.change_log order by id",
  );
  const planChange = log.rows.find((r) => { const x = r as Record<string, string>; return x.entity === "plans" && x.action === "update"; }) as Record<string, string>;
  assert.equal(planChange.action, "update");
  assert.equal(planChange.user_id, ADMIN);
  assert.equal(planChange.b, "8990");
  assert.equal(planChange.a, "9990");
  assert.ok(log.rows.some((r) => (r as { action: string }).action === "publish"));
  // revertendo o preço de teste
  await db.query("update public.plans set price_cents = 8990 where family='unlimited' and modality='corte'");
});

test("restrições de dados", async () => {
  await assert.rejects(db.query("insert into public.plans (family, modality, name, price_cents) values ('unlimited','corte','dup',1)"));
  await assert.rejects(db.query("insert into public.services (category, name) values ('massagem','X')"));
  await assert.rejects(db.query("insert into public.reviews (author_name, body, rating) values ('Ana','ok',6)"));
  await assert.rejects(db.query("insert into public.site_settings (id) values (2)"));
});

test("tentativas de login só acessíveis pela chave secreta", async () => {
  await assert.rejects(as("anon", null, "insert into public.login_attempts (key_hash, success) values ('x', false)"));
  await assert.rejects(as("authenticated", ADMIN, "select * from public.login_attempts"), /permission denied/);
  await as("service_role", null, "insert into public.login_attempts (key_hash, success) values ('x', false)");
  await as("service_role", null, "select public.prune_login_attempts()");
});

test("limite de login funciona pelo site público sem chave secreta", async () => {
  const k = "a".repeat(64);
  // a tabela continua fechada para o visitante
  await assert.rejects(as("anon", null, "select * from public.login_attempts"), /permission denied/);
  // mas o visitante registra e consulta tentativas pelas funções controladas
  await as("anon", null, "select public.record_login_attempts($1, false)", [[k, "b".repeat(64)]]);
  await as("anon", null, "select public.record_login_attempts($1, false)", [[k]]);
  const r = (await as("anon", null, "select key_hash, success from public.recent_login_attempts($1)", [[k]])) as {
    rows: { success: boolean }[];
  };
  assert.equal(r.rows.length, 2);
  assert.ok(r.rows.every((x) => x.success === false));
  // só aceita hashes no formato esperado e no máximo 4 por chamada
  await assert.rejects(as("anon", null, "select public.record_login_attempts($1, false)", [["nao-e-hash"]]));
  await assert.rejects(as("anon", null, "select public.record_login_attempts($1, false)", [Array(5).fill(k)]));
});

test("storage: apenas admin envia mídia", async () => {
  await assert.rejects(
    as("authenticated", OTHER, "insert into storage.objects (bucket_id, name) values ('media', 'gallery/x.jpg')"),
  );
  await as("authenticated", ADMIN, "insert into storage.objects (bucket_id, name) values ('media', 'gallery/x.jpg')");
  const b = await db.query<{ public: boolean }>("select public from storage.buckets where id='media'");
  assert.equal(b.rows[0].public, true);
});
