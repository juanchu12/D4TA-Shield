/** Superficie plana (sin borde ni sombra). `raised` la sube un tono sobre otra superficie. */
export function Panel({
  children,
  className = "",
  raised = false,
}: {
  children: React.ReactNode;
  className?: string;
  raised?: boolean;
}) {
  return <div className={`surface${raised ? " surface--raised" : ""} ${className}`.trim()}>{children}</div>;
}
