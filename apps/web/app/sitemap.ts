import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * Solo URLs públicas indexables. `/login` es noindex y el resto exige sesión,
 * por lo que no se listan. No se declara `lastModified` para no inventar fechas.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/`, priority: 1 }];
}
