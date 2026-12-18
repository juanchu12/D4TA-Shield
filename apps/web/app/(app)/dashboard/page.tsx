"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { EmptyState, Loading, Notice, PageHead, RiskBadge } from "@/components";
import {
  ApiError,
  analyzeContract,
  clearToken,
  listContracts,
  uploadContract,
  type ContractSummary,
} from "@/lib/api";
import { formatDate, friendlyError, statusInfo } from "@/lib/labels";

function uploadError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 400 || err.status === 413) return "No se ha podido subir el archivo. Comprueba que es un PDF o un DOCX.";
    if (err.status === 422) return "No se ha podido leer el texto del documento. Un PDF escaneado sin texto seleccionable puede no leerse.";
    if (err.status === 502 || err.status === 503) {
      return "El contrato se ha subido, pero el análisis ha fallado. Aparece en la lista con estado «Con error».";
    }
  }
  return friendlyError(err, "No se ha podido subir y analizar el contrato. Inténtalo de nuevo.");
}

export default function DashboardPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [contracts, setContracts] = useState<ContractSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<{ message: string; expired: boolean } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ tone: "info" | "error"; text: string } | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await listContracts();
      setContracts(res.data);
    } catch (err) {
      setLoadError({
        message: friendlyError(err, "No se han podido cargar los contratos. Inténtalo de nuevo."),
        expired: err instanceof ApiError && err.status === 401,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function logout() {
    clearToken();
    router.push("/login");
    router.refresh();
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setNotice(null);
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setNotice({ tone: "error", text: "Solo se admiten borradores en PDF o DOCX." });
      input.value = "";
      return;
    }
    setUploading(true);
    try {
      const { data } = await uploadContract(file);
      await analyzeContract(data.id);
      setNotice({ tone: "info", text: `«${file.name}» se ha subido y analizado.` });
    } catch (err) {
      setNotice({ tone: "error", text: uploadError(err) });
    } finally {
      setUploading(false);
      input.value = "";
      await refresh();
    }
  }

  const totalHigh = contracts.reduce((sum, c) => sum + c.risk_counts.alto, 0);
  const totalDiscrepancies = contracts.reduce((sum, c) => sum + c.discrepancy_count, 0);

  const uploadButton = (
    <>
      <button type="button" className="btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
        {uploading ? <span className="spinner" aria-hidden style={{ borderTopColor: "#fff" }} /> : <Upload className="h-4 w-4" aria-hidden />}
        {uploading ? "Subiendo y analizando…" : "Subir borrador"}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.docx"
        className="sr-only"
        tabIndex={-1}
        aria-label="Seleccionar borrador de contrato en PDF o DOCX"
        onChange={onUpload}
        disabled={uploading}
      />
    </>
  );

  return (
    <div className="app-stack">
      <PageHead
        title="Contratos"
        lede="Borradores subidos a tu cuenta, con el riesgo que el análisis ha encontrado en cada uno."
        actions={<div>{uploadButton}</div>}
      />

      {uploading && (
        <Loading>Analizando las cláusulas. Puede tardar según la longitud del contrato.</Loading>
      )}
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      {loading && contracts.length === 0 && !loadError ? (
        <Loading>Cargando contratos…</Loading>
      ) : loadError ? (
        <Notice
          tone="error"
          actions={
            <>
              <button type="button" className="btn btn--secondary btn--sm" onClick={refresh}>
                Reintentar
              </button>
              {loadError.expired && (
                <button type="button" className="btn btn--sm" onClick={logout}>
                  Cerrar sesión
                </button>
              )}
            </>
          }
        >
          {loadError.message}
        </Notice>
      ) : contracts.length === 0 ? (
        <EmptyState
          title="Todavía no hay contratos"
          action={
            <button type="button" className="btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
              <Upload className="h-4 w-4" aria-hidden />
              Subir el primer borrador
            </button>
          }
        >
          Sube un borrador en PDF o DOCX. D4TA Shield lo separa en cláusulas y señala las que merecen una segunda
          mirada.
        </EmptyState>
      ) : (
        <>
          <div className="stats">
            <div className="stat">
              <span className="stat__value">{contracts.length}</span>
              <span className="stat__label">{contracts.length === 1 ? "Contrato" : "Contratos"}</span>
            </div>
            <div className="stat">
              <span className="stat__value">{totalHigh}</span>
              <span className="stat__label">Cláusulas de riesgo alto</span>
            </div>
            <div className="stat">
              <span className="stat__value">{totalDiscrepancies}</span>
              <span className="stat__label">Cláusulas con revisión prioritaria</span>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <caption className="sr-only">Contratos subidos</caption>
              <thead>
                <tr>
                  <th scope="col">Contrato</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Cláusulas</th>
                  <th scope="col">Riesgo por cláusula</th>
                  <th scope="col">Revisión prioritaria</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((c) => {
                  const status = statusInfo(c.status);
                  const analyzed = c.risk_counts.alto + c.risk_counts.medio + c.risk_counts.bajo > 0;
                  return (
                    <tr key={c.id}>
                      <th scope="row">
                        <Link href={`/contracts/${c.id}`} className="row-link">
                          {c.filename}
                        </Link>
                        {formatDate(c.created_at) && <span className="cell-sub">Subido el {formatDate(c.created_at)}</span>}
                      </th>
                      <td data-label="Estado">
                        <span className={`badge badge--${status.tone}`}>{status.label}</span>
                      </td>
                      <td data-label="Cláusulas" className="num">
                        {c.clause_count}
                      </td>
                      <td data-label="Riesgo por cláusula" className="cell-badges-row">
                        {analyzed ? (
                          <div className="cell-badges">
                            <RiskBadge level="alto" count={c.risk_counts.alto} />
                            <RiskBadge level="medio" count={c.risk_counts.medio} />
                            <RiskBadge level="bajo" count={c.risk_counts.bajo} />
                          </div>
                        ) : (
                          <span className="text-muted">Sin analizar</span>
                        )}
                      </td>
                      <td data-label="Revisión prioritaria" className="num">
                        {analyzed ? c.discrepancy_count : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
