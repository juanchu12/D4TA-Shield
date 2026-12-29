"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ClauseResult } from "@/components/ClauseResult";
import { EmptyState, Loading, Notice, PageHead } from "@/components";
import { ApiError, clearToken, getDiscrepancies, listContracts } from "@/lib/api";
import type { RiskLevel } from "@/lib/brand";
import { friendlyError } from "@/lib/labels";

type Discrepancy = {
  clause_id: string;
  category: string;
  risk_level: RiskLevel;
  explanation: string;
  quoted_evidence: string;
  detected_by?: string;
  discrepancy_reason?: string | null;
};

type Group = { contractId: string; filename: string; discrepancies: Discrepancy[] };

export default function DiscrepanciesPage() {
  const router = useRouter();
  const [items, setItems] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; expired: boolean } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: contracts } = await listContracts();
      const withDisc = contracts.filter((c) => c.discrepancy_count > 0);
      const results = await Promise.all(
        withDisc.map(async (c) => {
          const res = await getDiscrepancies(c.id);
          return {
            contractId: c.id,
            filename: c.filename,
            discrepancies: res.data as Discrepancy[],
          };
        }),
      );
      setItems(results.filter((r) => r.discrepancies.length > 0));
    } catch (err) {
      setError({
        message: friendlyError(err, "No se han podido cargar las discrepancias. Inténtalo de nuevo."),
        expired: err instanceof ApiError && err.status === 401,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function logout() {
    clearToken();
    router.push("/login");
    router.refresh();
  }

  const total = items.reduce((sum, g) => sum + g.discrepancies.length, 0);

  return (
    <div className="app-stack">
      <PageHead
        title="Discrepancias"
        lede="Cláusulas que conviene revisar primero: las reglas y el modelo de lenguaje no coinciden, o el modelo no pudo citar el texto que motiva su resultado."
      />

      {loading ? (
        <Loading>Cargando discrepancias…</Loading>
      ) : error ? (
        <Notice
          tone="error"
          actions={
            <>
              <button type="button" className="btn btn--secondary btn--sm" onClick={load}>
                Reintentar
              </button>
              {error.expired && (
                <button type="button" className="btn btn--sm" onClick={logout}>
                  Cerrar sesión
                </button>
              )}
            </>
          }
        >
          {error.message}
        </Notice>
      ) : items.length === 0 ? (
        <EmptyState
          title="No hay discrepancias"
          action={
            <Link href="/dashboard" className="btn">
              Ver contratos
            </Link>
          }
        >
          Ninguno de tus contratos analizados tiene cláusulas con revisión prioritaria. Cuando el análisis de un
          contrato encuentre alguna, aparecerá aquí.
        </EmptyState>
      ) : (
        <>
          <p className="text-muted" role="status">
            {total} {total === 1 ? "cláusula" : "cláusulas"} en {items.length} {items.length === 1 ? "contrato" : "contratos"}.
          </p>
          <div className="app-stack">
            {items.map(({ contractId, filename, discrepancies }) => (
              <section key={contractId} className="surface group" aria-labelledby={`g-${contractId}`}>
                <div className="group__head">
                  <h2 id={`g-${contractId}`} className="group__title font-display">
                    {filename}
                  </h2>
                  <Link href={`/contracts/${contractId}`} className="link link--block">
                    Abrir contrato
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
                {discrepancies.map((d) => (
                  <div key={d.clause_id} className="finding">
                    <ClauseResult
                      level={d.risk_level}
                      category={d.category}
                      explanation={d.explanation}
                      evidence={d.quoted_evidence}
                      detectedBy={d.detected_by ?? ""}
                      priorityReason={d.discrepancy_reason ?? ""}
                    />
                  </div>
                ))}
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
