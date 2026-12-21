import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { REVIEW_SOURCES, REVIEW_SOURCE_LABELS, type PublicReview } from "@/lib/site/schema";
import { ActionForm, ConfirmButton } from "@/components/admin/ActionForm";
import { Checkbox, SelectField, TextArea, TextField } from "@/components/admin/Fields";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { saveReviewAction, setReviewStateAction } from "../../_actions/content";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Avaliações" };

type Review = PublicReview & { status: "pending" | "approved"; active: boolean };

const sourceOptions = REVIEW_SOURCES.map((s) => ({ value: s, label: REVIEW_SOURCE_LABELS[s] }));
const ratingOptions = [
  { value: "", label: "Sem nota" },
  ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} estrela${n > 1 ? "s" : ""}` })),
];

function ReviewFields({ r }: { r?: Review }) {
  return (
    <div className="grid-2">
      {r && <input type="hidden" name="id" value={r.id} />}
      <TextField label="Nome do cliente" name="author_name" defaultValue={r?.author_name} required maxLength={80} />
      <SelectField label="Nota (se o cliente deu)" name="rating" options={ratingOptions} defaultValue={r?.rating ? String(r.rating) : ""} />
      <TextArea label="Depoimento (texto original)" name="body" defaultValue={r?.body} required rows={4} maxLength={1200} className="span-2" />
      <SelectField label="Origem" name="source" options={sourceOptions} defaultValue={r?.source ?? "google"} />
      <TextField label="Link da avaliação (opcional)" name="source_url" type="url" defaultValue={r?.source_url ?? ""} />
      <TextField label="Data" name="review_date" type="date" defaultValue={r?.review_date ?? ""} />
      <SelectField
        label="Status"
        name="status"
        options={[
          { value: "pending", label: "Aguardando aprovação" },
          { value: "approved", label: "Aprovada" },
        ]}
        defaultValue={r?.status ?? "pending"}
      />
      <Checkbox label="Ativa" name="active" defaultChecked={r?.active ?? true} />
      <Checkbox
        label="Confirmo que este depoimento é real e que o cliente autorizou a publicação."
        name="confirm_real"
        defaultChecked={Boolean(r)}
      />
    </div>
  );
}

function StateButton({ id, op, label }: { id: string; op: string; label: string }) {
  return (
    <form action={setReviewStateAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="op" value={op} />
      <button type="submit" className="abtn abtn--ghost abtn--small">
        {label}
      </button>
    </form>
  );
}

export default async function ReviewsAdminPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("reviews").select("*").order("position").order("created_at", { ascending: false });
  const reviews = (data ?? []) as Review[];

  return (
    <>
      <header className="page-head">
        <h1>Avaliações</h1>
        <p>
          Somente depoimentos reais, com autorização. Para importar avaliações do Google automaticamente seria preciso a API
          do Google (com chave e faturamento) — veja a documentação do projeto.
        </p>
      </header>

      <section className="panel-card">
        <h2>
          Cadastradas <small>({reviews.length})</small>
        </h2>
        {reviews.length === 0 && <p className="empty">Nenhuma avaliação cadastrada.</p>}
        <ul className="item-list">
          {reviews.map((r) => (
            <li key={r.id} className={`item ${r.active ? "" : "is-off"}`}>
              <details>
                <summary>
                  <span className="item__title">{r.author_name}</span>
                  <span className="item__meta">
                    <span className={`pill ${r.status === "approved" ? "pill--ok" : "pill--warn"}`}>
                      {r.status === "approved" ? "aprovada" : "pendente"}
                    </span>
                    {!r.active && <span className="pill">desativada</span>} {REVIEW_SOURCE_LABELS[r.source]}
                  </span>
                </summary>
                <ActionForm action={saveReviewAction} submitLabel="Salvar avaliação">
                  <ReviewFields r={r} />
                </ActionForm>
              </details>
              <div className="row-actions">
                {r.status === "pending" ? (
                  <StateButton id={r.id} op="approve" label="Aprovar" />
                ) : (
                  <StateButton id={r.id} op="unapprove" label="Revogar aprovação" />
                )}
                {r.active ? (
                  <StateButton id={r.id} op="deactivate" label="Desativar" />
                ) : (
                  <StateButton id={r.id} op="activate" label="Ativar" />
                )}
                <form action={setReviewStateAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="op" value="delete" />
                  <ConfirmButton message="Excluir esta avaliação definitivamente?">Excluir</ConfirmButton>
                </form>
                <MoveButtons table="reviews" id={r.id} label={r.author_name} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel-card" id="nova">
        <h2>Nova avaliação</h2>
        <ActionForm action={saveReviewAction} submitLabel="Cadastrar" resetOnSuccess>
          <ReviewFields />
        </ActionForm>
      </section>
    </>
  );
}
