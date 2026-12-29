import type { ReactNode } from "react";
import { AlertOctagon, Info } from "lucide-react";

/** Aviso en línea. `error` se anuncia a lectores de pantalla (role=alert). */
export function Notice({
  tone = "info",
  children,
  actions,
}: {
  tone?: "info" | "error";
  children: ReactNode;
  actions?: ReactNode;
}) {
  const Icon = tone === "error" ? AlertOctagon : Info;
  return (
    <div className={`notice notice--${tone}`} role={tone === "error" ? "alert" : "status"}>
      <Icon className="h-4 w-4" aria-hidden />
      <div>
        <p>{children}</p>
        {actions && <div className="notice__actions">{actions}</div>}
      </div>
    </div>
  );
}

/** Estado de carga accesible. */
export function Loading({ children = "Cargando…" }: { children?: ReactNode }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden />
      <span>{children}</span>
    </div>
  );
}

/** Estado vacío: explica qué falta y ofrece la acción para salir de él. */
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <h2 className="empty__title">{title}</h2>
      <p className="empty__text">{children}</p>
      {action}
    </div>
  );
}

/** Cabecera de página: título, entradilla y acción principal. */
export function PageHead({
  title,
  lede,
  actions,
}: {
  title: string;
  lede?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {lede && <p className="page-head__lede">{lede}</p>}
      </div>
      {actions}
    </div>
  );
}
