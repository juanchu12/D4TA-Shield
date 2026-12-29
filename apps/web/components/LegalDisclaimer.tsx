import { AlertTriangle } from "lucide-react";
import { brand } from "@/lib/brand";

export function LegalDisclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="notice notice--warn"
      style={compact ? { fontSize: "0.875rem", padding: "0.85rem 1rem" } : undefined}
      role="note"
      aria-label="Aviso legal"
    >
      <AlertTriangle className="h-4 w-4" aria-hidden />
      <p>{brand.disclaimer}</p>
    </div>
  );
}
