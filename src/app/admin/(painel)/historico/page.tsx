import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { PublishForm } from "@/components/admin/PublishForm";
import { ConfirmButton } from "@/components/admin/ActionForm";
import { republishAction } from "../../_actions/publish";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Publicação e histórico" };

const ENTITY: Record<string, string> = {
  site_settings: "Configurações",
  content_sections: "Conteúdo",
  services: "Serviço",
  plans: "Plano",
  gallery_categories: "Categoria da galeria",
  gallery_items: "Foto da galeria",
  reviews: "Avaliação",
  releases: "Publicação",
};
const ACTION: Record<string, string> = {
  create: "criou",
  update: "alterou",
  delete: "excluiu",
  publish: "publicou",
};

function when(d: string) {
  return new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
}

function describe(row: { entity: string; before: Record<string, unknown> | null; after: Record<string, unknown> | null; entity_id: string | null }) {
  const obj = row.after ?? row.before ?? {};
  const name = (obj.name ?? obj.author_name ?? obj.alt ?? obj.key ?? obj.note ?? row.entity_id ?? "") as string;
  if (row.entity !== "plans" && row.entity !== "services") return String(name);
  if (row.before && row.after && row.before.price_cents !== row.after.price_cents) {
    const f = (v: unknown) => (typeof v === "number" ? `R$ ${(v / 100).toFixed(2).replace(".", ",")}` : "—");
    return `${name}: ${f(row.before.price_cents)} → ${f(row.after.price_cents)}`;
  }
  return String(name);
}

export default async function HistoryPage() {
  const { supabase } = await requireAdminPage();
  const [{ data: releases }, { data: log }] = await Promise.all([
    supabase.from("releases").select("id, published_at, note").order("published_at", { ascending: false }).limit(20),
    supabase.from("change_log").select("id, at, entity, entity_id, action, before, after").order("at", { ascending: false }).limit(150),
  ]);
  const latest = releases?.[0]?.id;

  return (
    <>
      <header className="page-head">
        <h1>Publicação e histórico</h1>
        <p>O site público só muda quando você publica. Antes, confira a pré-visualização.</p>
      </header>

      <section className="panel-card">
        <h2>Publicar rascunho</h2>
        <div className="row-actions">
          <a className="abtn abtn--ghost" href="/admin/preview" target="_blank" rel="noopener noreferrer">
            Pré-visualizar rascunho ↗
          </a>
        </div>
        <PublishForm />
      </section>

      <section className="panel-card">
        <h2>Versões publicadas</h2>
        {!releases?.length && <p className="empty">Nenhuma publicação ainda.</p>}
        <ol className="timeline">
          {(releases ?? []).map((r, i) => (
            <li key={r.id}>
              <b>#{r.id}</b> {when(r.published_at)} {r.note && <span className="muted">— {r.note}</span>}
              {r.id === latest ? (
                <span className="pill pill--ok">no ar</span>
              ) : (
                i < 10 && (
                  <form action={republishAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <ConfirmButton
                      className="abtn abtn--ghost abtn--small"
                      message={`Voltar o site público para a versão #${r.id}? O rascunho não é alterado.`}
                    >
                      Republicar esta versão
                    </ConfirmButton>
                  </form>
                )
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="panel-card">
        <h2>Alterações recentes</h2>
        <table className="atable">
          <thead>
            <tr>
              <th scope="col">Quando</th>
              <th scope="col">Ação</th>
              <th scope="col">Item</th>
            </tr>
          </thead>
          <tbody>
            {(log ?? []).map((row) => (
              <tr key={row.id}>
                <td>{when(row.at)}</td>
                <td>
                  {ACTION[row.action] ?? row.action} · {ENTITY[row.entity] ?? row.entity}
                </td>
                <td>{describe(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
