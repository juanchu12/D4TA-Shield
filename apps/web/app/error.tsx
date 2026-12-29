"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap" style={{ paddingBlock: "3rem", minHeight: "100vh" }}>
      <div className="empty">
        <h1 className="empty__title font-display" style={{ fontSize: "clamp(1.75rem, 1.2rem + 1.8vw, 2.5rem)" }}>
          Algo ha fallado
        </h1>
        <p className="empty__text">No se ha podido mostrar esta pantalla. Inténtalo de nuevo; si sigue fallando, vuelve a la portada.</p>
        <div className="hero__actions" style={{ marginTop: 0 }}>
          <button type="button" className="btn" onClick={reset}>
            Reintentar
          </button>
          <Link href="/" className="btn btn--secondary">
            Ir a la portada
          </Link>
        </div>
      </div>
    </main>
  );
}
