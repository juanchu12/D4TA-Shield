"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertOctagon, ArrowLeft } from "lucide-react";
import { Logo, LegalDisclaimer } from "@/components";
import { ApiError, login, setToken } from "@/lib/api";
import { COMPANY } from "@/lib/seo";

const INSIDE = [
  "Tus contratos, con el riesgo de cada cláusula y el texto que lo motiva.",
  "Las cláusulas donde las reglas y el modelo de lenguaje no coinciden, para revisarlas primero.",
  "La revisión de las cláusulas de riesgo alto, con registro de quién y cuándo.",
] as const;

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  // Sin credenciales precargadas: el acceso es siempre con cuenta propia.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { token } = await login(email, password);
      setToken(token);
      router.push(params.get("next") || "/dashboard");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && (err.status === 400 || err.status === 401)) {
        setError("El email o la contraseña no son correctos.");
      } else {
        setError("No se ha podido iniciar sesión. Inténtalo de nuevo en unos minutos.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth__side">
        <Logo size="md" />
        <div>
          <h2 className="font-display">Segunda lectura de un contrato antes de firmar</h2>
          <ul className="dots-list" style={{ maxWidth: "30rem" }}>
            {INSIDE.map((text) => (
              <li key={text} className="text-muted">
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-muted" style={{ fontSize: "0.9375rem" }}>
          D4TA Shield es un producto de {COMPANY.name}, {COMPANY.locality}.
        </p>
      </aside>

      <main id="main" className="auth__main">
        <div className="auth__brand-mobile">
          <Logo size="md" />
        </div>

        <div>
          <h1 className="font-display text-4xl font-semibold" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>
            Acceder
          </h1>
          <p className="mt-3 text-muted">Entra con la cuenta de tu empresa en D4TA Shield.</p>

          <form onSubmit={onSubmit} className="auth__form" aria-describedby={error ? "login-error" : undefined}>
            <div className="field">
              <label className="field__label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                aria-invalid={error ? true : undefined}
                required
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="password">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                aria-invalid={error ? true : undefined}
                required
              />
            </div>

            {error && (
              <div id="login-error" className="notice notice--error" role="alert">
                <AlertOctagon className="h-4 w-4" aria-hidden />
                <p>{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn--lg btn--block">
              {loading ? (
                <>
                  <span className="spinner" aria-hidden style={{ borderTopColor: "#fff" }} />
                  Entrando…
                </>
              ) : (
                "Entrar"
              )}
            </button>
          </form>

          <p className="mt-6 text-muted" style={{ fontSize: "0.9375rem" }}>
            ¿No tienes cuenta?{" "}
            <a href={COMPANY.contactUrl} className="link">
              Escribe a D4TA
            </a>
            .
          </p>
        </div>

        <div className="grid gap-4">
          <LegalDisclaimer compact />
          <Link href="/" className="link link--block" style={{ justifySelf: "start" }}>
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Volver a la portada
          </Link>
        </div>
      </main>
    </div>
  );
}
