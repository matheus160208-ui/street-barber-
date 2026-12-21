/* Cria o ÚNICO administrador inicial e imprime um link de uso único para ele definir a senha.
   Nenhuma senha é digitada aqui nem fica no código.
   Uso: node --env-file=.env.local scripts/create-admin.mjs email@dominio.com */
import { createClient } from "@supabase/supabase-js";

const email = (process.argv[2] ?? "").trim().toLowerCase();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error("Informe o e-mail: node --env-file=.env.local scripts/create-admin.mjs voce@exemplo.com");
  process.exit(1);
}
if (!url || !key) {
  console.error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY no .env.local");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const { count } = await db.from("admin_users").select("user_id", { count: "exact", head: true });
if ((count ?? 0) > 0 && !process.argv.includes("--force")) {
  console.error("Já existe um administrador. O painel foi projetado para uma única conta (use --force para substituir).");
  process.exit(1);
}

let { data, error } = await db.auth.admin.generateLink({ type: "invite", email });
if (error && /already|registered|exists/i.test(error.message)) {
  ({ data, error } = await db.auth.admin.generateLink({ type: "recovery", email }));
}
if (error || !data?.user) {
  console.error("Falha ao gerar o convite:", error?.message);
  process.exit(1);
}

if (process.argv.includes("--force")) await db.from("admin_users").delete().neq("user_id", data.user.id);
const ins = await db.from("admin_users").upsert({ user_id: data.user.id });
if (ins.error) {
  console.error("Falha ao registrar o administrador:", ins.error.message);
  process.exit(1);
}

const type = data.properties.verification_type ?? "invite";
const link = `${site}/auth/confirm?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=${type}&next=/admin/nova-senha`;
console.log("\nAdministrador registrado:", email);
console.log("Abra o link abaixo (uso único, expira em ~24 h) para criar a senha:\n");
console.log(link, "\n");
