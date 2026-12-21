import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/env";
import { isDemoMode } from "@/lib/demo-config";

export default function robots(): MetadataRoute.Robots {
  if (isDemoMode()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/auth", "/api", "/demo-acesso"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
