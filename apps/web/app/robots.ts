import type { MetadataRoute } from "next";
import { AI_CRAWLERS, PRIVATE_PATHS, SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const disallow = [...PRIVATE_PATHS];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // Un grupo específico anula al `*`, así que se repite la lista de rutas privadas.
      { userAgent: [...AI_CRAWLERS], allow: "/", disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
