import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { BRAND_LOGO } from "@/lib/brand";
import { DEFAULT_SETTINGS } from "@/lib/site/defaults";
import type { SiteSettings } from "@/lib/site/schema";
import { isAddressPublishable } from "@/lib/site/links";

// Painel: cada página depende do login validado no servidor, então pode esperar.
export const instant = false;

export const metadata: Metadata = { title: "Dashboard" };

function fmt(d: string | null | undefined) {
  return d ? new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—";
}

export default async function DashboardPage() {
  const { supabase } = await requireAdminPage();
  const [services, plans, gallery, reviews, lastRelease, settings] = await Promise.all([
    supabase.from("services").select("id, active, price_cents, duration_minutes"),
    supabase.from("plans").select("id, published"),
    supabase.from("gallery_items").select("id, active"),
    supabase.from("reviews").select("id, status, active"),
    supabase.from("releases").select("id, published_at, note").order("published_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("site_settings").select("data").eq("id", 1).maybeSingle(),
  ]);
  const since = lastRelease.data?.published_at ?? "1970-01-01";
  const { count: pendingChanges } = await supabase
    .from("change_log")
    .select("id", { count: "exact", head: true })
    .gt("at", since)
    .neq("action", "publish");

  const s = services.data ?? [];
  const r = reviews.data ?? [];
  const cfg = (settings.data?.data as SiteSettings | undefined) ?? DEFAULT_SETTINGS;
  const missingPrices = s.filter((x) => x.active && (x.price_cents === null || x.duration_minutes === null)).length;

  const pendencias = [
    !BRAND_LOGO && "Logo original ainda não instalada (arquivo em public/brand e src/lib/brand.ts).",
    !isAddressPublishable(cfg.address) && "Endereço não confirmado — o site não exibe endereço nem mapa.",
    missingPrices > 0 && `${missingPrices} serviço(s) ativo(s) sem preço ou duração confirmados.`,
    r.some((x) => x.status === "pending") && `${r.filter((x) => x.status === "pending").length} avaliação(ões) aguardando aprovação.`,
    !lastRelease.data && "O site ainda não foi publicado pelo painel (está exibindo o conteúdo inicial).",
  ].filter(Boolean) as string[];

  const cards = [
    { label: "Serviços ativos", value: `${s.filter((x) => x.active).length}/${s.length}`, href: "/admin/servicos" },
    { label: "Planos publicados", value: `${(plans.data ?? []).filter((x) => x.published).length}/6`, href: "/admin/planos" },
    { label: "Fotos na galeria", value: `${(gallery.data ?? []).filter((x) => x.active).length}`, href: "/admin/galeria" },
    { label: "Avaliações aprovadas", value: `${r.filter((x) => x.status === "approved" && x.active).length}`, href: "/admin/avaliacoes" },
  ];

  return (
    <>
      <header className="page-head">
        <h1>Dashboard</h1>
        <p>Resumo do site e do que falta publicar.</p>
      </header>

      <section className="stat-grid" aria-label="Resumo">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="stat">
            <span>{c.label}</span>
            <b>{c.value}</b>
          </Link>
        ))}
      </section>

      <section className="panel-card">
        <h2>Situação da publicação</h2>
        <dl className="kv">
          <div>
            <dt>Última publicação</dt>
            <dd>
              {lastRelease.data ? `#${lastRelease.data.id} em ${fmt(lastRelease.data.published_at)}` : "Nunca publicado"}
              {lastRelease.data?.note && <small> — {lastRelease.data.note}</small>}
            </dd>
          </div>
          <div>
            <dt>Alterações no rascunho desde então</dt>
            <dd>
              <span className={`pill ${pendingChanges ? "pill--warn" : "pill--ok"}`}>
                {pendingChanges ? `${pendingChanges} não publicada(s)` : "Tudo publicado"}
              </span>
            </dd>
          </div>
        </dl>
        <div className="row-actions">
          <Link className="abtn abtn--primary" href="/admin/historico">
            Revisar e publicar
          </Link>
          <a className="abtn abtn--ghost" href="/admin/preview" target="_blank">
            Pré-visualizar rascunho ↗
          </a>
        </div>
      </section>

      {pendencias.length > 0 && (
        <section className="panel-card panel-card--warn">
          <h2>Pendências antes da divulgação</h2>
          <ul className="checklist">
            {pendencias.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel-card">
        <h2>Atalhos</h2>
        <div className="shortcut-grid">
          <Link href="/admin/editor?secao=hero">Editar a home</Link>
          <Link href="/admin/servicos#novo">Novo serviço</Link>
          <Link href="/admin/galeria#nova">Enviar fotos</Link>
          <Link href="/admin/avaliacoes#nova">Cadastrar avaliação</Link>
          <Link href="/admin/configuracoes">Endereço e horários</Link>
          <Link href="/admin/planos">Planos Street</Link>
        </div>
      </section>
    </>
  );
}
