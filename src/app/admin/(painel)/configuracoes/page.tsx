import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/site/defaults";
import { settingsSchema, DAY_CODES, type SiteSettings } from "@/lib/site/schema";
import { ActionForm } from "@/components/admin/ActionForm";
import { Checkbox, TextArea, TextField } from "@/components/admin/Fields";
import { saveSettingsAction } from "../../_actions/content";
import { changePasswordAction, logoutAction } from "../../_actions/auth";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Configurações" };

const DAY_LABELS: Record<(typeof DAY_CODES)[number], string> = {
  Mo: "Seg", Tu: "Ter", We: "Qua", Th: "Qui", Fr: "Sex", Sa: "Sáb", Su: "Dom",
};

export default async function SettingsPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("site_settings").select("data").eq("id", 1).maybeSingle();
  const parsed = settingsSchema.safeParse({ ...DEFAULT_SETTINGS, ...((data?.data as object) ?? {}) });
  const s: SiteSettings = parsed.success ? parsed.data : DEFAULT_SETTINGS;
  const hoursRows = [...s.hours, ...Array(Math.max(0, 3 - s.hours.length)).fill(null)].slice(0, 7);
  const socialRows = [...s.socialLinks, null, null].slice(0, 4);

  return (
    <>
      <header className="page-head">
        <h1>Configurações</h1>
        <p>Contatos, agendamento, endereço, horários, redes e SEO. Ficam em rascunho até publicar.</p>
      </header>

      <ActionForm action={saveSettingsAction} submitLabel="Salvar configurações">
        <section className="panel-card">
          <h2>Contato e agendamento</h2>
          <div className="grid-2">
            <TextField label="Nome do negócio" name="businessName" defaultValue={s.businessName} required />
            <TextField
              label="Link de agendamento (CashBarber)"
              name="cashbarberUrl"
              type="url"
              defaultValue={s.cashbarberUrl}
              required
            />
            <TextField
              label="WhatsApp (DDI + DDD + número)"
              name="whatsappNumber"
              defaultValue={s.whatsappNumber}
              inputMode="numeric"
              required
              hint="Ex.: 5544999117528"
            />
            <TextField label="WhatsApp como exibido" name="whatsappDisplay" defaultValue={s.whatsappDisplay} required />
            <TextField label="Instagram (sem @)" name="instagramHandle" defaultValue={s.instagramHandle} required />
            <TextField
              label="Perfil no Google (link da empresa, opcional)"
              name="googleBusinessUrl"
              type="url"
              defaultValue={s.googleBusinessUrl}
            />
          </div>
        </section>

        <section className="panel-card">
          <h2>Endereço</h2>
          <div className="grid-3">
            <TextField label="Rua / avenida" name="address.street" defaultValue={s.address.street} className="span-2" />
            <TextField label="Número" name="address.number" defaultValue={s.address.number} />
            <TextField label="Complemento" name="address.complement" defaultValue={s.address.complement} />
            <TextField label="Bairro" name="address.district" defaultValue={s.address.district} />
            <TextField label="CEP" name="address.postalCode" defaultValue={s.address.postalCode} />
            <TextField label="Cidade" name="address.city" defaultValue={s.address.city} />
            <TextField label="UF" name="address.state" defaultValue={s.address.state} maxLength={2} />
          </div>
          <Checkbox
            name="address.confirmed"
            label="Endereço confirmado pela barbearia"
            hint="Só com esta opção marcada o site exibe endereço, mapa e botão de rota."
            defaultChecked={s.address.confirmed}
          />
        </section>

        <section className="panel-card">
          <h2>Horários</h2>
          <p className="muted">Deixe o rótulo vazio para remover uma linha.</p>
          {hoursRows.map((h, i) => (
            <fieldset key={i} className="hours-row">
              <legend className="sr-only">Horário {i + 1}</legend>
              <TextField label="Rótulo" name={`hours.${i}.label`} defaultValue={h?.label ?? ""} placeholder="ex.: Segunda a sexta" />
              <div className="days">
                {DAY_CODES.map((d) => (
                  <label key={d} className="day">
                    <input type="checkbox" name={`hours.${i}.day.${d}`} defaultChecked={h?.days.includes(d)} />
                    {DAY_LABELS[d]}
                  </label>
                ))}
              </div>
              <TextField label="Abre" name={`hours.${i}.opens`} type="time" defaultValue={h?.opens ?? "09:00"} />
              <TextField label="Fecha" name={`hours.${i}.closes`} type="time" defaultValue={h?.closes ?? "18:00"} />
            </fieldset>
          ))}
        </section>

        <section className="panel-card">
          <h2>Outras redes</h2>
          {socialRows.map((l, i) => (
            <div key={i} className="grid-2">
              <TextField label="Nome" name={`social.${i}.label`} defaultValue={l?.label ?? ""} placeholder="ex.: TikTok" />
              <TextField label="Link" name={`social.${i}.url`} type="url" defaultValue={l?.url ?? ""} />
            </div>
          ))}
        </section>

        <section className="panel-card">
          <h2>SEO</h2>
          <TextField label="Título da página (até 70 caracteres)" name="seo.title" defaultValue={s.seo.title} maxLength={70} required />
          <TextArea
            label="Descrição (50 a 170 caracteres)"
            name="seo.description"
            defaultValue={s.seo.description}
            minLength={50}
            maxLength={170}
            rows={3}
            required
          />
        </section>
      </ActionForm>

      <section className="panel-card" id="conta">
        <h2>Conta do administrador</h2>
        <ActionForm action={changePasswordAction} submitLabel="Trocar senha" resetOnSuccess>
          <div className="grid-2">
            <TextField label="Nova senha" name="password" type="password" autoComplete="new-password" minLength={12} required />
            <TextField label="Repita a senha" name="confirm" type="password" autoComplete="new-password" minLength={12} required />
          </div>
        </ActionForm>
        <form action={logoutAction} className="row-actions">
          <input type="hidden" name="scope" value="global" />
          <button type="submit" className="abtn abtn--ghost">
            Sair de todos os dispositivos
          </button>
        </form>
      </section>
    </>
  );
}
