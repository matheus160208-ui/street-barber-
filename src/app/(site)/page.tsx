import type { Metadata } from "next";
import { SiteHome } from "@/components/site/SiteHome";
import { introBootScript } from "@/components/site/Intro";
import { getCurrentYear, getPublishedSite } from "@/lib/site/data";
import { buildJsonLd } from "@/lib/site/seo";
import { SITE_URL } from "@/lib/env";
import { isDemoMode } from "@/lib/demo-config";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getPublishedSite();
  const { seo, businessName } = site.settings;
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: "/" },
    keywords: [
      "barbearia em Umuarama",
      "barbearia Umuarama PR",
      "corte masculino em Umuarama",
      "barba em Umuarama",
      "planos de barbearia em Umuarama",
    ],
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: SITE_URL,
      siteName: businessName,
      title: seo.title,
      description: seo.description,
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
    robots: isDemoMode() ? { index: false, follow: false } : { index: true, follow: true },
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

export default async function HomePage() {
  const site = await getPublishedSite();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(site, SITE_URL)).replace(/</g, "\\u003c") }}
      />
      <SiteHome site={site} year={await getCurrentYear()} />
    </>
  );
}
