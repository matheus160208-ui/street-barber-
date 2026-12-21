import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/env";
import { getPublishedSite } from "@/lib/site/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getPublishedSite();
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: site.publishedAt ? new Date(site.publishedAt) : undefined,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
