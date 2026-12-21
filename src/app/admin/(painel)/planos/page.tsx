import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { mediaUrl } from "@/lib/env";
import { FAMILY_LABELS, MODALITY_LABELS, PLAN_FAMILIES, type PublicPlan } from "@/lib/site/schema";
import { formatPrice } from "@/lib/site/links";
import { ActionForm } from "@/components/admin/ActionForm";
import { Checkbox, ImageField, TextArea, TextField } from "@/components/admin/Fields";
import { savePlanAction } from "../../_actions/content";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Planos" };

type Plan = PublicPlan & { published: boolean };

export default async function PlansAdminPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("plans").select("*").order("position");
  const plans = (data ?? []) as Plan[];

  return (
    <>
      <header className="page-head">
        <h1>Planos Street</h1>
        <p>
          Os seis planos. Não acrescente benefícios, taxas ou regras de cancelamento que não tenham sido definidos pela
          barbearia.
        </p>
      </header>
      {plans.length === 0 && (
        <p className="panel-card panel-card--warn">Nenhum plano no banco. Rode o arquivo supabase/seed.sql.</p>
      )}
      {PLAN_FAMILIES.map((fam) => (
        <section key={fam} className={`panel-card plan-admin is-${fam}`}>
          <h2>{FAMILY_LABELS[fam]}</h2>
          <div className="plan-admin__grid">
            {plans
              .filter((p) => p.family === fam)
              .map((p) => (
                <article key={p.id} className="plan-admin__card">
                  <header>
                    <h3>{MODALITY_LABELS[p.modality]}</h3>
                    <span className="plan-admin__price">{formatPrice(p.price_cents)}</span>
                    <span className={`pill ${p.published ? "pill--ok" : ""}`}>{p.published ? "publicado" : "oculto"}</span>
                  </header>
                  <ActionForm action={savePlanAction} submitLabel="Salvar plano">
                    <input type="hidden" name="id" value={p.id} />
                    <TextField label="Nome" name="name" defaultValue={p.name} required />
                    <div className="grid-2">
                      <TextField
                        label="Valor (R$)"
                        name="price"
                        inputMode="decimal"
                        required
                        defaultValue={(p.price_cents / 100).toFixed(2).replace(".", ",")}
                      />
                      <TextField
                        label="Período (opcional)"
                        name="period_label"
                        placeholder="ex.: /mês"
                        defaultValue={p.period_label ?? ""}
                        hint="Só preencha se confirmado."
                      />
                    </div>
                    <TextArea label="Condições" name="conditions" rows={2} defaultValue={p.conditions ?? ""} />
                    <TextArea label="Descrição (opcional)" name="description" rows={2} defaultValue={p.description ?? ""} />
                    <ImageField label="Imagem de fundo (opcional)" currentUrl={mediaUrl(p.image_path)} />
                    <Checkbox label="Publicado" name="published" defaultChecked={p.published} />
                  </ActionForm>
                </article>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
