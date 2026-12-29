"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AlertOctagon, ArrowLeft, CheckCircle2 } from "lucide-react";
import { ClauseResult } from "@/components/ClauseResult";
import { Loading, Notice, PageHead, RiskBadge } from "@/components";
import { ApiError, getReport, reviewFlag } from "@/lib/api";
import type { RiskLevel } from "@/lib/brand";
import { formatDateTime, friendlyError } from "@/lib/labels";

type Clause = {
  id: string;
  index: number;
  title: string;
  text: string;
};

type Analysis = {
  clause_id: string;
  category: string;
  risk_level: RiskLevel;
  explanation: string;
  quoted_evidence: string;
  detected_by: string;
  requires_priority_review: boolean;
  discrepancy_reason?: string | null;
};

type Flag = {
  id: string;
  engine_clause_id: string;
  risk_level: RiskLevel;
  human_reviewed: boolean;
  human_reviewed_at?: string | null;
};

type Filter = "todas" | RiskLevel;

export default function ContractPage() {
  const { id } = useParams<{ id: string }>();
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [flags, setFlags] = useState<Flag[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("todas");
  const [filename, setFilename] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState("");

  const refresh = useCallback(
    async (background = false) => {
      if (!background) setLoading(true);
      setLoadError("");
      try {
        const res = await getReport(id);
        const data = res.data;
        const nextAnalyses = (data.analyses as Analysis[]) ?? [];
        setFilename(String(data.filename ?? ""));
        setClauses((data.clauses as Clause[]) ?? []);
        setAnalyses(nextAnalyses);
        setFlags((data.flags as Flag[]) ?? []);
        // Primera carga: se abre la primera cláusula de riesgo alto o, si no hay, la primera analizada.
        setSelected((prev) => {
          if (prev) return prev;
          const first = nextAnalyses.find((a) => a.risk_level === "alto") ?? nextAnalyses[0];
          return first ? first.clause_id : null;
        });
      } catch (err) {
        if (background) throw err;
        setLoadError(
          err instanceof ApiError && err.status === 404
            ? "No se ha encontrado este contrato. Puede que no exista o que no pertenezca a tu cuenta."
            : friendlyError(err, "No se ha podido cargar el contrato. Inténtalo de nuevo."),
        );
      } finally {
        if (!background) setLoading(false);
      }
    },
    [id],
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  const analysisMap = useMemo(() => Object.fromEntries(analyses.map((a) => [a.clause_id, a])), [analyses]);
  const flagMap = useMemo(() => Object.fromEntries(flags.map((f) => [f.engine_clause_id, f])), [flags]);

  const counts = useMemo(() => {
    const c = { alto: 0, medio: 0, bajo: 0, prioritarias: 0 };
    for (const a of analyses) {
      c[a.risk_level] += 1;
      if (a.requires_priority_review) c.prioritarias += 1;
    }
    return c;
  }, [analyses]);

  const highFlags = flags.filter((f) => f.risk_level === "alto");
  const highReviewed = highFlags.filter((f) => f.human_reviewed).length;

  const visibleClauses = clauses.filter((c) => filter === "todas" || analysisMap[c.id]?.risk_level === filter);

  async function markReviewed(flagId: string) {
    setReviewing(flagId);
    setReviewError("");
    try {
      await reviewFlag(id, flagId);
      await refresh(true);
    } catch (err) {
      setReviewError(friendlyError(err, "No se ha podido registrar la revisión. Inténtalo de nuevo."));
    } finally {
      setReviewing(null);
    }
  }

  function renderDetail(clause: Clause, headingLevel: 2 | 3) {
    const a = analysisMap[clause.id];
    const flag = flagMap[clause.id];
    if (!a) {
      return <p className="detail__text text-muted">Esta cláusula no tiene análisis todavía.</p>;
    }
    return (
      <ClauseResult
        headingLevel={headingLevel}
        level={a.risk_level}
        category={a.category}
        explanation={a.explanation}
        evidence={a.quoted_evidence}
        detectedBy={a.detected_by}
        priorityReason={a.requires_priority_review ? (a.discrepancy_reason ?? "") : undefined}
      >
        {flag && a.risk_level === "alto" && (
          <div className="grid gap-3">
            {flag.human_reviewed ? (
              <p>
                <span className="badge badge--ok">
                  <CheckCircle2 className="h-4 w-4" aria-hidden />
                  Revisada y registrada en auditoría
                </span>
                {flag.human_reviewed_at && formatDateTime(flag.human_reviewed_at) && (
                  <span className="detail__meta"> · {formatDateTime(flag.human_reviewed_at)}</span>
                )}
              </p>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn--block"
                  onClick={() => markReviewed(flag.id)}
                  disabled={reviewing !== null}
                >
                  {reviewing === flag.id ? (
                    <>
                      <span className="spinner" aria-hidden style={{ borderTopColor: "#fff" }} />
                      Registrando…
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                      Marcar como revisada
                    </>
                  )}
                </button>
                <p className="detail__meta">Queda registrado quién la revisa y cuándo.</p>
              </>
            )}
            {reviewError && <Notice tone="error">{reviewError}</Notice>}
          </div>
        )}
      </ClauseResult>
    );
  }

  if (loading) {
    return <Loading>Cargando contrato…</Loading>;
  }

  if (loadError) {
    return (
      <div className="app-stack">
        <Link href="/dashboard" className="link link--block" style={{ justifySelf: "start" }}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Volver a contratos
        </Link>
        <Notice
          tone="error"
          actions={
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => refresh()}>
              Reintentar
            </button>
          }
        >
          {loadError}
        </Notice>
      </div>
    );
  }

  const selectedClause = clauses.find((c) => c.id === selected) ?? null;
  const analyzed = analyses.length > 0;

  const filters: Array<{ key: Filter; label: string; count: number }> = [
    { key: "todas", label: "Todas", count: clauses.length },
    { key: "alto", label: "Riesgo alto", count: counts.alto },
    { key: "medio", label: "Riesgo medio", count: counts.medio },
    { key: "bajo", label: "Riesgo bajo", count: counts.bajo },
  ];

  return (
    <div className="app-stack">
      <div>
        <Link href="/dashboard" className="link link--block">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Volver a contratos
        </Link>
      </div>

      <PageHead
        title={filename || "Contrato"}
        lede={`${clauses.length} ${clauses.length === 1 ? "cláusula" : "cláusulas"}. Selecciona una para ver por qué se señala.`}
        actions={
          <Link href="/discrepancies" className="btn btn--secondary btn--sm">
            <AlertOctagon className="h-4 w-4" aria-hidden />
            Ver discrepancias
          </Link>
        }
      />

      {analyzed ? (
        <div className="stats">
          <div className="stat">
            <span className="stat__value">{counts.alto}</span>
            <span className="stat__label">Riesgo alto</span>
          </div>
          <div className="stat">
            <span className="stat__value">{counts.medio}</span>
            <span className="stat__label">Riesgo medio</span>
          </div>
          <div className="stat">
            <span className="stat__value">{counts.bajo}</span>
            <span className="stat__label">Riesgo bajo</span>
          </div>
          <div className="stat">
            <span className="stat__value">{counts.prioritarias}</span>
            <span className="stat__label">Revisión prioritaria</span>
          </div>
          <div className="stat">
            <span className="stat__value">
              {highReviewed}/{highFlags.length}
            </span>
            <span className="stat__label">Riesgo alto revisadas</span>
          </div>
        </div>
      ) : (
        <Notice tone="info">
          Este contrato todavía no tiene análisis. Las cláusulas se muestran sin nivel de riesgo.
        </Notice>
      )}

      {clauses.length === 0 ? (
        <Notice tone="info">No se han encontrado cláusulas en este documento.</Notice>
      ) : (
        <div className="review">
          <section aria-labelledby="doc-title" className="app-stack" style={{ gap: "1rem" }}>
            <div className="page-head" style={{ alignItems: "center" }}>
              <h2 id="doc-title" className="font-display text-2xl">
                Documento
              </h2>
              {analyzed && (
                <div className="chips" role="group" aria-label="Filtrar cláusulas por riesgo">
                  {filters.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      className="chip"
                      aria-pressed={filter === f.key}
                      onClick={() => setFilter(f.key)}
                    >
                      {f.label}
                      <span className="chip__count">{f.count}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {visibleClauses.length === 0 ? (
              <Notice tone="info">No hay cláusulas con este nivel de riesgo.</Notice>
            ) : (
              <ul className="clause-list">
                {visibleClauses.map((clause) => {
                  const a = analysisMap[clause.id];
                  const flag = flagMap[clause.id];
                  const isSelected = selected === clause.id;
                  return (
                    <li key={clause.id}>
                      <button
                        type="button"
                        onClick={() => setSelected(clause.id)}
                        aria-current={isSelected ? "true" : undefined}
                        className={`clause${a && a.risk_level !== "bajo" ? ` clause--${a.risk_level}` : ""}`}
                      >
                        <span className="clause__head">
                          <span className="clause__title">{clause.title || `Cláusula ${clause.index + 1}`}</span>
                          <span className="clause__marks">
                            {a && <RiskBadge level={a.risk_level} />}
                            {a?.requires_priority_review && <span className="badge badge--neutral">Revisión prioritaria</span>}
                            {flag?.human_reviewed && <span className="badge badge--ok">Revisada</span>}
                          </span>
                        </span>
                        <span className="clause__text" style={{ display: "block" }}>
                          {clause.text}
                        </span>
                      </button>
                      {isSelected && <div className="clause-inline">{renderDetail(clause, 3)}</div>}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <aside className="review-panel surface" aria-label="Detalle de la cláusula seleccionada">
            {selectedClause ? (
              <div className="grid gap-4">
                <p className="detail__meta">{selectedClause.title || `Cláusula ${selectedClause.index + 1}`}</p>
                {renderDetail(selectedClause, 2)}
              </div>
            ) : (
              <p className="text-muted">Selecciona una cláusula del documento para ver su análisis.</p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
