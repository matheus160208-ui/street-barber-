import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { mediaUrl } from "@/lib/env";
import { CATEGORY_LABELS, SERVICE_CATEGORIES } from "@/lib/site/schema";
import { formatDuration, formatPrice } from "@/lib/site/links";
import { ActionForm, ConfirmButton } from "@/components/admin/ActionForm";
import { Checkbox, ImageField, SelectField, TextArea, TextField } from "@/components/admin/Fields";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { deleteServiceAction, saveServiceAction } from "../../_actions/content";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Serviços" };

type Service = {
  id: string;
  category: (typeof SERVICE_CATEGORIES)[number];
  name: string;
  description: string | null;
  price_cents: number | null;
  duration_minutes: number | null;
  image_path: string | null;
  active: boolean;
};

const categoryOptions = SERVICE_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }));

function ServiceFields({ s }: { s?: Service }) {
  return (
    <div className="grid-2">
      {s && <input type="hidden" name="id" value={s.id} />}
      <TextField label="Nome" name="name" defaultValue={s?.name} required maxLength={80} />
      <SelectField label="Categoria" name="category" options={categoryOptions} defaultValue={s?.category ?? "cortes"} />
      <TextField
        label="Preço (R$)"
        name="price"
        inputMode="decimal"
        placeholder="a confirmar"
        defaultValue={s?.price_cents != null ? (s.price_cents / 100).toFixed(2).replace(".", ",") : ""}
        hint="Deixe vazio enquanto não estiver confirmado — o site mostra “Consulte”."
      />
      <TextField
        label="Duração (minutos)"
        name="duration_minutes"
        type="number"
        min={5}
        max={600}
        placeholder="a confirmar"
        defaultValue={s?.duration_minutes ?? ""}
        hint="Vazio = não exibe duração."
      />
      <TextArea label="Descrição" name="description" defaultValue={s?.description ?? ""} rows={3} maxLength={600} className="span-2" />
      <ImageField label="Imagem (opcional)" currentUrl={mediaUrl(s?.image_path)} />
      <Checkbox label="Ativo (aparece no site após publicar)" name="active" defaultChecked={s?.active ?? true} />
    </div>
  );
}

export default async function ServicesPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("services").select("*").order("position").order("created_at");
  const services = (data ?? []) as Service[];

  return (
    <>
      <header className="page-head">
        <h1>Serviços</h1>
        <p>Cortes, barba, acabamentos e combos. Alterações ficam em rascunho até a publicação.</p>
      </header>

      {SERVICE_CATEGORIES.map((cat) => {
        const list = services.filter((s) => s.category === cat);
        return (
          <section key={cat} className="panel-card">
            <h2>
              {CATEGORY_LABELS[cat]} <small>({list.length})</small>
            </h2>
            {list.length === 0 && <p className="empty">Nenhum serviço nesta categoria.</p>}
            <ul className="item-list">
              {list.map((s) => (
                <li key={s.id} className={`item ${s.active ? "" : "is-off"}`}>
                  <details>
                    <summary>
                      <span className="item__title">{s.name}</span>
                      <span className="item__meta">
                        {formatPrice(s.price_cents) ?? <em className="pill pill--warn">preço a confirmar</em>}
                        {" · "}
                        {formatDuration(s.duration_minutes) ?? <em className="pill pill--warn">duração a confirmar</em>}
                        {!s.active && <span className="pill">inativo</span>}
                      </span>
                    </summary>
                    <ActionForm action={saveServiceAction} submitLabel="Salvar serviço">
                      <ServiceFields s={s} />
                    </ActionForm>
                    <form action={deleteServiceAction} className="item__danger">
                      <input type="hidden" name="id" value={s.id} />
                      <ConfirmButton message={`Excluir o serviço “${s.name}”? Esta ação não pode ser desfeita.`}>
                        Excluir serviço
                      </ConfirmButton>
                    </form>
                  </details>
                  <MoveButtons table="services" id={s.id} scope={cat} label={s.name} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className="panel-card" id="novo">
        <h2>Novo serviço</h2>
        <ActionForm action={saveServiceAction} submitLabel="Criar serviço" resetOnSuccess>
          <ServiceFields />
        </ActionForm>
      </section>
    </>
  );
}
