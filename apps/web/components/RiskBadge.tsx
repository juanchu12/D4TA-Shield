import type { RiskLevel } from "@/lib/brand";
import { RISK_LABEL } from "@/lib/labels";

/** Nivel de riesgo siempre con texto (nunca solo color). Con `count` muestra el número de cláusulas. */
export function RiskBadge({ level, count, prefix = false }: { level: RiskLevel; count?: number; prefix?: boolean }) {
  return (
    <span className={`badge badge--${level}`}>
      {prefix ? `Riesgo ${level}` : RISK_LABEL[level]}
      {count !== undefined && <span className="badge__count">{count}</span>}
    </span>
  );
}
