import type { RiskLevel } from "./brand";

/** Etiquetas legibles de los valores que devuelve la API (no cambian el contrato). */

const CATEGORY: Record<string, string> = {
  responsabilidad: "Responsabilidad",
  indemnizacion: "Indemnización",
  terminacion: "Terminación",
  renovacion: "Renovación",
  jurisdiccion: "Jurisdicción",
  propiedad_intelectual: "Propiedad intelectual",
  confidencialidad: "Confidencialidad",
  no_competencia: "No competencia",
  exclusividad: "Exclusividad",
  penalizaciones: "Penalizaciones",
  fuerza_mayor: "Fuerza mayor",
  otros: "Otros",
};

export function categoryLabel(value: string): string {
  if (CATEGORY[value]) return CATEGORY[value];
  const text = value.replace(/_/g, " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "Sin categoría";
}

const DETECTED_BY: Record<string, string> = {
  rule: "Reglas",
  llm: "Modelo de lenguaje",
  both: "Reglas y modelo de lenguaje",
};

export function detectedByLabel(value: string): string {
  return DETECTED_BY[value] ?? (value || "No indicado");
}

const STATUS: Record<string, { label: string; tone: "neutral" | "ok" | "error" }> = {
  pendiente: { label: "Pendiente", tone: "neutral" },
  en_revision: { label: "En revisión", tone: "neutral" },
  resuelto: { label: "Resuelto", tone: "ok" },
  failed: { label: "Con error", tone: "error" },
};

export function statusInfo(value: string): { label: string; tone: "neutral" | "ok" | "error" } {
  return STATUS[value] ?? { label: value, tone: "neutral" };
}

export const RISK_LABEL: Record<RiskLevel, string> = {
  alto: "Alto",
  medio: "Medio",
  bajo: "Bajo",
};

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** Mensaje de error legible para la persona usuaria (sin exponer detalles técnicos). */
export function friendlyError(err: unknown, fallback: string): string {
  const status = typeof err === "object" && err && "status" in err ? Number((err as { status: unknown }).status) : 0;
  if (status === 401) return "Tu sesión ha caducado. Cierra sesión y vuelve a entrar.";
  if (status === 403) return "No tienes permiso para esta acción.";
  if (status === 404) return "No se ha encontrado el contrato.";
  if (err instanceof TypeError) return "No se ha podido conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.";
  return fallback;
}
