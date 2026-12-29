import { SCENE_H, SCENE_W, STYLES, DOT_RADIUS, buildScene } from "@/lib/dots";

/**
 * Fotograma final de la escena de puntos como SVG estático (componente de servidor).
 * Es el contenido de respaldo cuando no hay JavaScript, hay movimiento reducido o el canvas aún no ha cargado.
 * Cada punto es un segmento de longitud cero con extremo redondo: pesa mucho menos que un <circle> por punto.
 */
export function DocumentScene() {
  const pts = buildScene();
  return (
    <svg
      className="hero-art__static"
      viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
      preserveAspectRatio="xMidYMid meet"
      focusable="false"
    >
      {STYLES.map((style, s) => (
        <path
          key={s}
          d={pts
            .filter((p) => p.s === s)
            .map((p) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h0`)
            .join("")}
          stroke={style.color}
          strokeOpacity={style.alpha}
          strokeWidth={(DOT_RADIUS * style.size * 2).toFixed(2)}
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </svg>
  );
}
