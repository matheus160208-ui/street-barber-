import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { mediaUrl } from "@/lib/env";
import { DEFAULT_SECTIONS } from "@/lib/site/defaults";
import { SECTION_KEYS, SECTION_LABELS, type Section } from "@/lib/site/schema";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Conteúdo" };

export default async function ContentPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("content_sections").select("key, data, updated_at");
  const byKey = new Map((data ?? []).map((r) => [r.key, r]));

  return (
    <>
      <header className="page-head">
        <h1>Conteúdo</h1>
        <p>
          Títulos, textos, imagens e banners de cada seção. Informações institucionais (contato, endereço, horários) ficam
          em <Link href="/admin/configuracoes">Configurações</Link>.
        </p>
      </header>
      <ul className="content-grid">
        {SECTION_KEYS.map((k) => {
          const row = byKey.get(k);
          const s = { ...DEFAULT_SECTIONS[k], ...((row?.data as Section) ?? {}) };
          const img = mediaUrl(s.image);
          return (
            <li key={k} className={`content-card ${s.visible ? "" : "is-off"}`}>
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt="" loading="lazy" />
              ) : (
                <div className="content-card__noimg">{k === "hero" ? "Sem banner (ilustração conceitual)" : "Sem imagem"}</div>
              )}
              <div className="content-card__body">
                <small>{SECTION_LABELS[k]}</small>
                <b>{s.title.split("\n")[0] || "—"}</b>
                <span className="muted">
                  {s.visible ? "Visível" : "Oculta"}
                  {row?.updated_at && ` · editado em ${new Date(row.updated_at).toLocaleDateString("pt-BR")}`}
                </span>
                <Link className="abtn abtn--small abtn--primary" href={`/admin/editor?secao=${k}`}>
                  Editar
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
