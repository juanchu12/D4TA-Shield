import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { RiskBadge } from "@/components/RiskBadge";
import type { RiskLevel } from "@/lib/brand";
import { categoryLabel, detectedByLabel } from "@/lib/labels";

const LLM_SEPARATOR = " | LLM: ";

/**
 * Resultado del análisis de una cláusula: nivel, categoría, explicación, texto citado y capa que la detectó.
 * Lo usan el detalle de contrato y el ejemplo de la portada, para que ambos se vean igual.
 */
export function ClauseResult({
  level,
  category,
  explanation,
  evidence,
  detectedBy,
  priorityReason,
  headingLevel = 3,
  children,
}: {
  level: RiskLevel;
  category: string;
  explanation: string;
  evidence: ReactNode;
  detectedBy: string;
  /** Si la cláusula requiere revisión prioritaria, el motivo (puede ser texto vacío). */
  priorityReason?: string | null;
  headingLevel?: 2 | 3;
  children?: ReactNode;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  // Con ambas capas, el motor une las dos explicaciones con " | LLM: ".
  const parts = explanation.includes(LLM_SEPARATOR) ? explanation.split(LLM_SEPARATOR) : null;

  return (
    <div className="detail">
      <div>
        <Heading className="detail__title">{categoryLabel(category)}</Heading>
        <p className="mt-2">
          <RiskBadge level={level} prefix />
        </p>
      </div>

      <div>
        <span className="detail__label">Por qué se señala</span>
        {parts ? (
          <div className="grid gap-2">
            <p className="detail__text">
              <strong className="font-semibold">Reglas: </strong>
              {parts[0]}
            </p>
            <p className="detail__text">
              <strong className="font-semibold">Modelo de lenguaje: </strong>
              {parts.slice(1).join(LLM_SEPARATOR)}
            </p>
          </div>
        ) : (
          <p className="detail__text">{explanation}</p>
        )}
      </div>

      <div>
        <span className="detail__label">Texto citado de la cláusula</span>
        <blockquote className="quote">{evidence || "Sin texto citado."}</blockquote>
      </div>

      <p className="detail__meta">Detectado por: {detectedByLabel(detectedBy)}</p>

      {priorityReason !== undefined && priorityReason !== null && (
        <div className="notice notice--warn">
          <AlertTriangle className="h-4 w-4" aria-hidden />
          <p>
            <strong className="font-semibold">Revisión prioritaria.</strong>
            {priorityReason ? ` ${priorityReason}` : ""}
          </p>
        </div>
      )}

      {children}
    </div>
  );
}
