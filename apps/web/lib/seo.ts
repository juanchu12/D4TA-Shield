/**
 * Datos de SEO y descubribilidad de D4TA Shield (única fuente de verdad).
 *
 * El copy sale de `d4-tools/_shared/products.json` (entrada `shield`, `es.*`),
 * que coincide con https://yourd4ta.com. Para cambiar el dominio basta con
 * `NEXT_PUBLIC_SITE_URL` en build (ver README, sección "SEO y descubribilidad").
 */
import type { Metadata } from "next";

const DEFAULT_SITE_URL = "https://shield.yourd4ta.com";

/** URL pública sin barra final. Se lee en build; por defecto, producción. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL).replace(/\/+$/, "");

export const PRODUCT_NAME = "D4TA Shield";
/** es.title de products.json (seoTitle del producto). */
export const SEO_TITLE = "Segunda lectura de un contrato antes de firmar — D4TA Shield";
/** es.desc de products.json (≤160 caracteres). */
export const SEO_DESCRIPTION =
  "Escanea borradores de contrato y marca cláusulas de riesgo antes de que comercial firme.";
export const OG_IMAGE_URL = `${SITE_URL}/og.png`;
export const OG_IMAGE_ALT = "D4TA Shield: segunda lectura de un contrato antes de firmar";
export const THEME_COLOR = "#070a14";

export const COMPANY = {
  name: "D4TA",
  url: "https://yourd4ta.com",
  contactUrl: "https://yourd4ta.com/contacto",
  productUrl: "https://yourd4ta.com/productos/shield",
  linkedin: "https://www.linkedin.com/company/d4ta/",
  locality: "Terrassa (Barcelona)",
} as const;

/**
 * Rutas que solo existen tras el login. Se usan en robots.ts; si se añade una
 * ruta nueva dentro de `app/(app)`, hay que añadirla aquí.
 */
export const PRIVATE_PATHS = ["/dashboard", "/contracts", "/discrepancies", "/api"] as const;

/** Rastreadores de IA que se permiten de forma explícita en robots. */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
] as const;

/** Open Graph completo para una ruta pública (Next no fusiona `openGraph` entre layout y página). */
export function buildOpenGraph(path: string): NonNullable<Metadata["openGraph"]> {
  return {
    type: "website",
    siteName: PRODUCT_NAME,
    locale: "es_ES",
    url: path,
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  };
}

/** JSON-LD `SoftwareApplication`, sin `offers` ni precio. */
export function buildSoftwareApplicationJsonLd(featureList: readonly string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: PRODUCT_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: SEO_DESCRIPTION,
    url: `${SITE_URL}/`,
    image: OG_IMAGE_URL,
    inLanguage: "es",
    featureList: [...featureList],
    publisher: {
      "@type": "Organization",
      name: COMPANY.name,
      url: COMPANY.url,
      sameAs: [COMPANY.linkedin],
    },
  };
}
