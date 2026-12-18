export const brand = {
  product: "D4TA Shield",
  company: "D4TA",
  tagline: "Segunda lectura contractual antes de la firma",
  colors: {
    void: "#070A14",
    void2: "#0B0F1F",
    blue: "#2B62E3",
    blueHover: "#1F4FC0",
    blueLight: "#6F9BFF",
    blueBg: "rgba(43,98,227,0.18)",
    ink: "#EEF0F8",
    muted: "#9AA2BD",
    border: "#1D2440",
    riskMedium: "#F5A524",
    riskHigh: "#F26D6D",
    riskLow: "#9AA2BD",
  },
  disclaimer:
    "D4TA Shield es una segunda lectura antes de la firma, no sustituto de asesoría legal. " +
    "Este informe señala patrones de riesgo en cláusulas individuales; la decisión final es siempre humana.",
};

export type RiskLevel = "bajo" | "medio" | "alto";

export function riskColor(level: RiskLevel): string {
  switch (level) {
    case "alto":
      return brand.colors.riskHigh;
    case "medio":
      return brand.colors.riskMedium;
    default:
      return brand.colors.riskLow;
  }
}
