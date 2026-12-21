import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { mediaUrl } from "@/lib/env";
import { DEFAULT_SECTIONS } from "@/lib/site/defaults";
import { SECTION_KEYS, SECTION_LABELS, sectionSchema, type SectionKey } from "@/lib/site/schema";
import { EditorShell } from "@/components/admin/EditorShell";
import { PublishForm } from "@/components/admin/PublishForm";
import { Checkbox, ImageField, TextArea, TextField } from "@/components/admin/Fields";
import { saveSectionAction } from "../../_actions/content";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Editor por seções" };

const ANCHORS: Record<SectionKey, string> = {
  hero: "inicio",
  about: "apresentacao",
  services: "servicos",
  plans: "planos",
  gallery: "galeria",
  reviews: "avaliacoes",
  location: "localizacao",
  contact: "contato",
  footer: "conteudo",
};

const HELP: Partial<Record<SectionKey, string>> = {
  hero: "Título: use uma quebra de linha para separar as linhas monumentais. A imagem vira banner de fundo (sem imagem, aparece a ilustração conceitual).",
  services: "Os serviços em si são editados em Serviços. “Botão” é o texto do botão de agendar.",
  plans: "Os seis planos são editados em Planos. “Botão” é o texto do CTA (QUERO FAZER PARTE DA STREET.).",
  gallery: "As fotos são gerenciadas em Galeria.",
  reviews: "Os depoimentos são gerenciados em Avaliações.",
  location: "Endereço e horários ficam em Configurações.",
  contact: "Botão = WhatsApp; Botão secundário = agendamento.",
  footer: "Use o texto para a assinatura do rodapé.",
};

export default async function EditorPage({ searchParams }: PageProps<"/admin/editor">) {
  const sp = await searchParams;
  const key = (SECTION_KEYS as readonly string[]).includes(String(sp.secao)) ? (sp.secao as SectionKey) : "hero";
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("content_sections").select("data").eq("key", key).maybeSingle();
  const parsed = sectionSchema.safeParse({ ...DEFAULT_SECTIONS[key], ...((data?.data as object) ?? {}) });
  const s = parsed.success ? parsed.data : DEFAULT_SECTIONS[key];

  return (
    <>
      <header className="page-head">
        <h1>Editor por seções</h1>
        <p>Edite, salve o rascunho, confira no desktop e no celular e publique.</p>
      </header>
      <nav className="section-tabs" aria-label="Seções">
        {SECTION_KEYS.map((k) => (
          <Link key={k} href={`/admin/editor?secao=${k}`} aria-current={k === key ? "page" : undefined}>
            {SECTION_LABELS[k]}
          </Link>
        ))}
      </nav>

      <EditorShell
        key={key}
        action={saveSectionAction}
        anchor={ANCHORS[key]}
        publishSlot={<PublishForm compact />}
      >
        <input type="hidden" name="key" value={key} />
        <h2 className="editor__title">{SECTION_LABELS[key]}</h2>
        {HELP[key] && <p className="muted">{HELP[key]}</p>}
        {key !== "hero" && <Checkbox name="visible" label="Seção visível no site" defaultChecked={s.visible} />}
        <TextField label="Chamada (texto pequeno acima do título)" name="eyebrow" defaultValue={s.eyebrow} maxLength={60} />
        <TextArea label="Título" name="title" defaultValue={s.title} maxLength={160} rows={2} />
        <TextArea label="Subtítulo" name="subtitle" defaultValue={s.subtitle} maxLength={300} rows={2} />
        <TextArea label="Texto" name="body" defaultValue={s.body} maxLength={1500} rows={5} />
        <div className="grid-2">
          <TextField label="Botão" name="ctaLabel" defaultValue={s.ctaLabel} maxLength={50} />
          <TextField label="Botão secundário" name="secondaryCtaLabel" defaultValue={s.secondaryCtaLabel} maxLength={50} />
        </div>
        <ImageField label={key === "hero" ? "Banner (opcional)" : "Imagem (opcional)"} currentUrl={mediaUrl(s.image)} />
        <TextField
          label="Descrição da imagem"
          name="imageAlt"
          defaultValue={s.imageAlt}
          maxLength={200}
          hint="Obrigatória com imagem. Para ilustrações, escreva “Imagem conceitual: …”."
        />
      </EditorShell>
    </>
  );
}
