import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { mediaUrl } from "@/lib/env";
import { ActionForm, ConfirmButton } from "@/components/admin/ActionForm";
import { Checkbox, ImageField, SelectField, TextField } from "@/components/admin/Fields";
import { MoveButtons } from "@/components/admin/MoveButtons";
import {
  deleteGalleryCategoryAction,
  deleteGalleryItemAction,
  saveGalleryCategoryAction,
  saveGalleryItemAction,
} from "../../_actions/content";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Galeria" };

type Item = {
  id: string;
  category_id: string | null;
  image_path: string;
  alt: string;
  caption: string | null;
  is_conceptual: boolean;
  active: boolean;
};

export default async function GalleryAdminPage() {
  const { supabase } = await requireAdminPage();
  const [{ data: cats }, { data: items }] = await Promise.all([
    supabase.from("gallery_categories").select("id, name, slug").order("position").order("name"),
    supabase.from("gallery_items").select("*").order("position").order("created_at"),
  ]);
  const categories = cats ?? [];
  const list = (items ?? []) as Item[];
  const catOptions = [{ value: "", label: "Sem categoria" }, ...categories.map((c) => ({ value: c.id, label: c.name }))];

  return (
    <>
      <header className="page-head">
        <h1>Galeria</h1>
        <p>Envie, substitua, exclua e reordene fotos. Marque como “conceitual” imagens que não são fotos reais da barbearia.</p>
      </header>

      <section className="panel-card" id="nova">
        <h2>Enviar foto</h2>
        <ActionForm action={saveGalleryItemAction} submitLabel="Enviar" pendingLabel="Enviando…" resetOnSuccess>
          <div className="grid-2">
            <ImageField label="Arquivo" required allowRemove={false} />
            <SelectField label="Categoria" name="category_id" options={catOptions} />
            <TextField label="Descrição da imagem (texto alternativo)" name="alt" required minLength={3} maxLength={200} />
            <TextField label="Legenda (opcional)" name="caption" maxLength={200} />
            <Checkbox label="Imagem conceitual (não é foto real da barbearia)" name="is_conceptual" />
            <Checkbox label="Ativa" name="active" defaultChecked />
          </div>
        </ActionForm>
      </section>

      <section className="panel-card">
        <h2>
          Fotos <small>({list.length})</small>
        </h2>
        {list.length === 0 && <p className="empty">Nenhuma foto enviada ainda.</p>}
        <ul className="gallery-admin">
          {list.map((it) => (
            <li key={it.id} className={`gallery-admin__item ${it.active ? "" : "is-off"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(it.image_path) ?? ""} alt={it.alt} loading="lazy" />
              <div className="gallery-admin__bar">
                <MoveButtons table="gallery_items" id={it.id} label={it.alt} />
                {!it.active && <span className="pill">inativa</span>}
                {it.is_conceptual && <span className="pill">conceitual</span>}
              </div>
              <details>
                <summary>Editar / substituir</summary>
                <ActionForm action={saveGalleryItemAction} submitLabel="Salvar">
                  <input type="hidden" name="id" value={it.id} />
                  <ImageField label="Substituir arquivo" allowRemove={false} />
                  <SelectField label="Categoria" name="category_id" options={catOptions} defaultValue={it.category_id ?? ""} />
                  <TextField label="Texto alternativo" name="alt" defaultValue={it.alt} required minLength={3} />
                  <TextField label="Legenda" name="caption" defaultValue={it.caption ?? ""} />
                  <Checkbox label="Imagem conceitual" name="is_conceptual" defaultChecked={it.is_conceptual} />
                  <Checkbox label="Ativa" name="active" defaultChecked={it.active} />
                </ActionForm>
                <form action={deleteGalleryItemAction} className="item__danger">
                  <input type="hidden" name="id" value={it.id} />
                  <ConfirmButton message="Excluir esta foto da galeria? O arquivo é apagado na próxima publicação.">
                    Excluir foto
                  </ConfirmButton>
                </form>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel-card">
        <h2>Categorias</h2>
        <ul className="item-list">
          {categories.map((c) => (
            <li key={c.id} className="item">
              <ActionForm action={saveGalleryCategoryAction} submitLabel="Renomear" className="aform--inline">
                <input type="hidden" name="id" value={c.id} />
                <TextField label="Nome" name="name" defaultValue={c.name} required />
              </ActionForm>
              <MoveButtons table="gallery_categories" id={c.id} label={c.name} />
              <form action={deleteGalleryCategoryAction}>
                <input type="hidden" name="id" value={c.id} />
                <ConfirmButton message={`Excluir a categoria “${c.name}”? As fotos ficam sem categoria.`}>Excluir</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
        <ActionForm action={saveGalleryCategoryAction} submitLabel="Adicionar categoria" resetOnSuccess className="aform--inline">
          <TextField label="Nova categoria" name="name" required minLength={2} maxLength={40} />
        </ActionForm>
      </section>
    </>
  );
}
