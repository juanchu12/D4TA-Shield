import type { Metadata } from "next";
import Link from "next/link";
import { ClauseResult } from "@/components/ClauseResult";
import { DocumentScene } from "@/components/DocumentScene";
import { DotsHero } from "@/components/DotsHero";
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
 * Todo el contenido describe solo lo que el código hace hoy: separa en cláusulas, siete reglas
 * deterministas + un modelo de lenguaje, discrepancias entre ambos y revisión humana auditada.
 * Del copy de products.json se omiten la cita de «ley o sentencia» y la comparación con
 * plantillas aprobadas: la aplicación actual no lo implementa (ver informe del PR).
 */
const FEATURES = [
  {
    title: "Separa el contrato cláusula por cláusula",
    text: "Lee borradores en PDF o DOCX y localiza cada cláusula por su encabezado: «Cláusula», «Artículo», «Capítulo», «Sección» o apartados numerados.",
  },
  {
    title: "Puntúa el riesgo de cada cláusula (bajo, medio o alto) y cita el texto literal que lo motiva",
    text: "Cada cláusula recibe un nivel de riesgo, una categoría, una explicación breve y el fragmento de su propio texto en el que se apoya.",
  },
  {
    title: "Contrasta reglas y modelo de lenguaje y señala las cláusulas donde no coinciden",
    text: "Siete reglas fijas y un modelo de lenguaje leen cada cláusula. Si no coinciden, la cláusula pasa a revisión prioritaria en lugar de resolverse en silencio.",
  },
  {
    title: "Permite marcar como revisadas las cláusulas de riesgo alto, con registro de auditoría",
    text: "Una persona confirma cada cláusula de riesgo alto y queda registrado quién la revisó y cuándo.",
  },
] as const;

const STEPS = [
  {
    title: "Subes el borrador",
    text: "Un contrato en PDF o DOCX, desde tu cuenta de D4TA Shield.",
  },
  {
    title: "Se separa en cláusulas",
    text: "Cada cláusula se localiza por su encabezado y se muestra por separado, con su texto completo.",
  },
  {
    title: "Se lee dos veces",
    text: "Las reglas y el modelo de lenguaje puntúan cada cláusula: riesgo bajo, medio o alto, con el texto que lo motiva.",
  },
  {
    title: "Una persona decide",
    text: "Las cláusulas con discrepancias salen primero. Quien revisa marca las de riesgo alto y queda registrado.",
  },
] as const;

const RULES = [
  "responsabilidad sin límite",
  "tope numérico de responsabilidad",
  "renovación automática o tácita",
  "preaviso corto (15 días o menos)",
  "cláusulas de jurisdicción",
  "penalizaciones con cifra",
  "exclusividad",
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
  "Trabaja con borradores en PDF o DOCX; un PDF escaneado sin texto seleccionable puede no leerse.",
  "El acceso requiere una cuenta.",
] as const;

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildSoftwareApplicationJsonLd(FEATURES.map((f) => f.title))} />

      <header className="site-head">
        <div className="wrap site-head__inner">
          <Link href="/" aria-label="D4TA Shield, portada">
            <Logo size="md" />
          </Link>
          <nav className="site-nav" aria-label="Secciones">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#que-hace">Qué hace</a>
            <a href="#limites">Límites</a>
          </nav>
          <div className="site-head__actions">
            <Link href="/login" className="btn btn--sm">
              Acceder
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero__grid">
            <div>
              <h1 id="hero-title">Segunda lectura de un contrato antes de firmar</h1>
              <p className="hero__lede">{SEO_DESCRIPTION}</p>
              <div className="hero__actions">
                <Link href="/login" className="btn btn--lg">
                  Acceder a la aplicación
                </Link>
                <a href={COMPANY.contactUrl} className="btn btn--lg btn--secondary">
                  Hablar con D4TA
                </a>
              </div>
              <p className="hero__note">Ayuda a la revisión: no sustituye a un abogado. El acceso requiere una cuenta.</p>
            </div>
            <DotsHero>
              <DocumentScene />
            </DotsHero>
          </div>
        </section>

        <section id="como-funciona" className="section" aria-labelledby="como-funciona-title">
          <div className="wrap">
            <h2 id="como-funciona-title" className="section__title">
              Cómo funciona
            </h2>
            <ol className="steps">
              {STEPS.map((step, i) => (
                <li key={step.title}>
                  <span className="steps__num" aria-hidden>
                    {i + 1}
                  </span>
                  <h3>
                    <span className="sr-only">Paso {i + 1}: </span>
                    {step.title}
                  </h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="que-hace" className="section section--raised" aria-labelledby="que-hace-title">
          <div className="wrap">
            <h2 id="que-hace-title" className="section__title">
              Qué hace
            </h2>
            <p className="section__lead">
              D4TA Shield lee un borrador de contrato, lo divide en cláusulas y marca las que merecen una segunda
              mirada, para que el abogado o quien revise el contrato empiece por lo que más importa.
            </p>

            <div className="features">
              {FEATURES.map((f) => (
                <div key={f.title}>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              ))}
            </div>

            <h3 className="font-display mt-16 text-2xl font-semibold" style={{ letterSpacing: "-0.02em" }}>
              Qué reglas aplica
            </h3>
            <p className="section__lead">
              Las reglas fijas buscan estos siete patrones. El modelo de lenguaje clasifica además cada cláusula en una
              categoría y un nivel de riesgo.
            </p>
            <ul className="dots-list" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))" }}>
              {RULES.map((r) => (
                <li key={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</li>
              ))}
            </ul>

            <h3 className="font-display mt-16 text-2xl font-semibold" style={{ letterSpacing: "-0.02em" }}>
              Así se ve un resultado
            </h3>
            <div className="example">
              <div className="surface surface--raised">
                <div className="example__head">
                  <span className="badge badge--ejemplo">Ejemplo</span>
                  <h4 className="font-display text-lg font-semibold">Cláusula del borrador</h4>
                </div>
                <p className="clause__text" style={{ marginTop: 0 }}>
                  <strong className="font-semibold">7. Responsabilidad.</strong> El Proveedor asumirá{" "}
                  <mark className="clause__mark">responsabilidad ilimitada</mark>{" "}
                  por cualquier daño derivado de la prestación del servicio, ya sea directo o indirecto.
                </p>
              </div>
              <div className="surface surface--raised">
                <div className="example__head">
                  <span className="badge badge--ejemplo">Ejemplo</span>
                  <h4 className="font-display text-lg font-semibold">Resultado del análisis</h4>
                </div>
                <ClauseResult
                  level="alto"
                  category="responsabilidad"
                  explanation="Detectada cláusula de responsabilidad sin límite explícito."
                  evidence={
                    <>
                      El Proveedor asumirá <mark>responsabilidad ilimitada</mark> por cualquier daño derivado de la
                      prestación
                    </>
                  }
                  detectedBy="rule"
                />
              </div>
            </div>
            <p className="example__note">
              Ejemplo con una cláusula inventada para mostrar el formato del resultado. No procede de ningún contrato
              real.
            </p>
          </div>
        </section>

        <section id="para-quien" className="section" aria-labelledby="para-quien-title">
          <div className="wrap split">
            <h2 id="para-quien-title" className="section__title">
              Para quién es
            </h2>
            <ul className="dots-list" style={{ marginTop: 0, fontSize: "1.125rem" }}>
              {AUDIENCE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="limites" className="section section--raised" aria-labelledby="limites-title">
          <div className="wrap split">
            <h2 id="limites-title" className="section__title">
              Límites
            </h2>
            <div>
              <ul className="dots-list" style={{ marginTop: 0 }}>
                {LIMITS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="mt-8">
                <LegalDisclaimer />
              </div>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="cta-title">
          <div className="wrap">
            <div className="cta">
              <h2 id="cta-title">¿Quieres verlo con tus propios contratos?</h2>
              <p>El acceso a la aplicación requiere una cuenta. Cuéntanos tu caso desde la página de contacto de D4TA.</p>
              <div className="hero__actions" style={{ marginTop: 0 }}>
                <a href={COMPANY.contactUrl} className="btn btn--lg">
                  Hablar con D4TA
                </a>
                <Link href="/login" className="btn btn--lg btn--secondary">
                  Ya tengo cuenta
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <div className="wrap">
          <p>
            D4TA Shield es un producto de{" "}
            <a href={COMPANY.url} className="link">
              D4TA
            </a>
            , {COMPANY.locality}.
          </p>
          <ul>
            <li>
              <a href={COMPANY.productUrl} className="link link--block">
                Ficha de producto
              </a>
            </li>
            <li>
              <a href={COMPANY.contactUrl} className="link link--block">
                Contacto
              </a>
            </li>
            <li>
              <a href={COMPANY.linkedin} className="link link--block">
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
