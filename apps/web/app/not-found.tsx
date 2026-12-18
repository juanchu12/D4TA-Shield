import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ paddingBlock: "3rem", minHeight: "100vh" }}>
      <Logo size="md" />
      <div className="empty" style={{ marginTop: "3rem" }}>
        <h1 className="empty__title font-display" style={{ fontSize: "clamp(1.75rem, 1.2rem + 1.8vw, 2.5rem)" }}>
          No encontramos esa página
        </h1>
        <p className="empty__text">La dirección no existe o ha cambiado. Vuelve a la portada o entra en la aplicación.</p>
        <div className="hero__actions" style={{ marginTop: 0 }}>
          <Link href="/" className="btn">
            Ir a la portada
          </Link>
          <Link href="/login" className="btn btn--secondary">
            Acceder
          </Link>
        </div>
      </div>
    </main>
  );
}
