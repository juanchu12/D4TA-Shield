import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components";
import LoginForm from "./LoginForm";

// Pantalla de acceso: no se indexa (se deja rastreable para que el robot lea el noindex).
export const metadata: Metadata = {
  title: "Acceso",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main id="main" className="wrap">
          <Loading />
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
