import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHome } from "@/components/site/SiteHome";
import { requireAdminPage } from "@/lib/auth";
import { buildDraftSnapshot, getCurrentYear } from "@/lib/site/data";
import "@/styles/site.css";

export const metadata: Metadata = { title: "Pré-visualização do rascunho", robots: { index: false, follow: false } };

async function Draft() {
  const { supabase } = await requireAdminPage();
  const site = await buildDraftSnapshot(supabase);
  return (
    <>
      <div className="preview-banner" role="status">
        Pré-visualização do RASCUNHO — não publicado
      </div>
      <SiteHome site={site} preview year={await getCurrentYear()} />
    </>
  );
}

export default function PreviewPage() {
  return (
    <Suspense fallback={<p style={{ padding: "2rem" }}>Carregando pré-visualização…</p>}>
      <Draft />
    </Suspense>
  );
}
