import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Logo, LegalDisclaimer } from "@/components";
import {
  COMPANY,
  SEO_DESCRIPTION,
  SEO_TITLE,
  buildOpenGraph,
  buildSoftwareApplicationJsonLd,
} from "@/lib/seo";

// Título absoluto: en la portada no se aplica el template "%s · D4TA Shield".
export const metadata: Metadata = {
  title: { absolute: SEO_TITLE },
  description: SEO_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: buildOpenGraph("/"),
};

/**
 * Funciones descritas solo con lo que el producto hace hoy (motor de reglas + LLM,
 * discrepancias y revisión humana auditada). Se omiten del copy de products.json la
 * cita de "ley o sentencia" y la comparación con plantillas aprobadas: la aplicación
 * actual no lo implementa (ver informe del PR).
 */
const FEATURES = [
  "Separa el contrato cláusula por cláusula",
  "Puntúa el riesgo de cada cláusula (bajo, medio o alto) y cita el texto literal que lo motiva",
  "Contrasta reglas y modelo de lenguaje y señala las cláusulas donde no coinciden",
  "Permite marcar como revisadas las cláusulas de riesgo alto, con registro de auditoría",
] as const;

const AUDIENCE = [
  "Equipos comerciales que firman antes de que lo lea un abogado",
  "Empresas con contratos internacionales",
  "Empresas sin departamento legal propio",
] as const;

const LIMITS = [
  "Es una ayuda a la revisión: no sustituye a un abogado ni ofrece asesoramiento legal.",
  "Señala patrones de riesgo en cláusulas concretas; no emite un veredicto de «firmar o no firmar».",
  "Puede equivocarse u omitir riesgos: el resultado debe revisarlo una persona cualificada.",
  "Trabaja con borradores en PDF o DOCX y el acceso requiere una cuenta.",
] as const;

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildSoftwareApplicationJsonLd(FEATURES)} />
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-10">
        <header>
          <Logo size="md" />
        </header>

        <main className="flex-1 py-14">
          <h1 className="font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">
            Segunda lectura de un contrato antes de firmar
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-ink">{SEO_DESCRIPTION}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="btn-primary px-6 py-3">
              Acceder a la aplicación
            </Link>
            <a href={COMPANY.contactUrl} className="btn-secondary px-6 py-3">
              Hablar con D4TA
            </a>
          </div>

          <section className="mt-16" aria-labelledby="que-hace">
            <h2 id="que-hace" className="font-display text-2xl font-semibold text-ink">
              Qué hace
            </h2>
            <p className="mt-3 leading-relaxed text-muted">
              D4TA Shield lee un borrador de contrato, lo divide en cláusulas y marca las que merecen una segunda
              mirada, para que el abogado o quien revise el contrato empiece por lo que más importa.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink marker:text-[var(--blue-light)]">
              {FEATURES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="mt-12" aria-labelledby="para-quien">
            <h2 id="para-quien" className="font-display text-2xl font-semibold text-ink">
              Para quién es
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink marker:text-[var(--blue-light)]">
              {AUDIENCE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="mt-12" aria-labelledby="limites">
            <h2 id="limites" className="font-display text-2xl font-semibold text-ink">
              Límites
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink marker:text-[var(--blue-light)]">
              {LIMITS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="mt-6">
              <LegalDisclaimer />
            </div>
          </section>
        </main>

        <footer className="pt-6 text-sm text-muted">
          <p>
            D4TA Shield es un producto de{" "}
            <a href={COMPANY.url} className="text-[var(--blue-light)] underline underline-offset-4">
              D4TA
            </a>
            , {COMPANY.locality}.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <a href={COMPANY.productUrl} className="text-[var(--blue-light)] underline underline-offset-4">
                Ficha de producto
              </a>
            </li>
            <li>
              <a href={COMPANY.contactUrl} className="text-[var(--blue-light)] underline underline-offset-4">
                Contacto
              </a>
            </li>
            <li>
              <a href={COMPANY.linkedin} className="text-[var(--blue-light)] underline underline-offset-4">
                LinkedIn
              </a>
            </li>
          </ul>
        </footer>
      </div>
    </>
  );
}
