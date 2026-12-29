/**
 * Firma visual de D4TA en Shield: un documento legal hecho de puntos cuyas cláusulas se van
 * revisando una a una (las de riesgo se marcan y explican). Canvas 2D, sin dependencias.
 *
 * `buildScene()` es una función pura y determinista: la usa el servidor para pintar el
 * fotograma final como SVG estático (contenido sin JS) y el cliente para animarlo.
 */

export const SCENE_W = 100;
export const SCENE_H = 80;

/** Estilos de punto: color D4TA, opacidad base y radio relativo. */
export const STYLES: ReadonlyArray<{ color: string; alpha: number; size: number }> = [
  { color: "#eef0f8", alpha: 0.9, size: 1 },
  { color: "#eef0f8", alpha: 0.5, size: 0.9 },
  { color: "#eef0f8", alpha: 0.2, size: 0.8 },
  { color: "#6f9bff", alpha: 1, size: 1 },
  { color: "#6f9bff", alpha: 0.42, size: 0.85 },
  { color: "#eef0f8", alpha: 0.95, size: 1.3 },
];

export type Pt = {
  x: number;
  y: number;
  /** Índice de estilo en STYLES. */
  s: number;
  /** Cláusula a la que pertenece (-1 = fija). */
  g: number;
  /** true = solo aparece cuando su cláusula ya se ha revisado. */
  m: boolean;
  /** Retraso extra (s) tras la revisión de su cláusula. */
  dl: number;
};

export const CLAUSE_COUNT = 6;
const CLAUSE_TOP = 21;
const CLAUSE_PITCH = 9.3;

/** Radio base de un punto, en unidades de escena. */
export const DOT_RADIUS = 0.3;

export function buildScene(): Pt[] {
  const pts: Pt[] = [];
  let g = -1;
  let m = false;
  let dl = 0;
  const dot = (x: number, y: number, s: number) => pts.push({ x, y, s, g, m, dl });
  const line = (x1: number, y1: number, x2: number, y2: number, st: number, s: number) => {
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / st));
    for (let i = 0; i <= n; i++) dot(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, s);
  };
  const ring = (cx: number, cy: number, r: number, s: number) => {
    const n = Math.max(8, Math.round((Math.PI * 2 * r) / 1.3));
    for (let i = 0; i < n; i++) dot(cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r, s);
  };
  const box = (x: number, y: number, w: number, h: number, st: number, s: number) => {
    line(x, y, x + w, y, st, s);
    line(x, y + h, x + w, y + h, st, s);
    line(x, y, x, y + h, st, s);
    line(x + w, y, x + w, y + h, st, s);
  };

  // rejilla tenue de fondo
  for (let gy = 2; gy < SCENE_H; gy += 4) for (let gx = 2; gx < SCENE_W; gx += 4) dot(gx, gy, 2);

  // el documento: hoja con esquina doblada
  line(6, 3, 50, 3, 1.4, 5);
  line(50, 3, 60, 13, 1.4, 5);
  line(50, 3, 50, 13, 1.6, 1);
  line(50, 13, 60, 13, 1.6, 1);
  line(60, 13, 60, 77, 1.4, 5);
  line(6, 77, 60, 77, 1.4, 5);
  line(6, 3, 6, 77, 1.4, 5);

  // título del documento
  line(12, 10, 34, 10, 1.4, 0);
  line(12, 13.5, 26, 13.5, 1.5, 2);

  // cláusulas
  const headLen = [14, 18, 12, 16, 15, 13];
  const bodyA = [36, 40, 32, 38, 34, 30];
  const bodyB = [28, 34, 38, 26, 36, 22];
  for (let k = 0; k < CLAUSE_COUNT; k++) {
    const y0 = CLAUSE_TOP + k * CLAUSE_PITCH;
    g = k;
    m = false;
    dl = 0;
    box(12, y0 - 1.2, 2.4, 2.4, 1.2, 1);
    line(17, y0, 17 + headLen[k], y0, 1.4, 0);
    line(12, y0 + 3.3, 12 + bodyA[k], y0 + 3.3, 1.5, 1);
    line(12, y0 + 6, 12 + bodyB[k], y0 + 6, 1.5, 1);
  }

  // cláusulas señaladas: marco en el documento, conector y nota con la explicación
  const flagged: Array<{ k: number; high: boolean; noteY: number }> = [
    { k: 1, high: true, noteY: 24 },
    { k: 3, high: false, noteY: 43 },
  ];
  for (const f of flagged) {
    const y0 = CLAUSE_TOP + f.k * CLAUSE_PITCH;
    const accent = f.high ? 3 : 4;
    g = f.k;
    m = true;
    dl = 0;
    box(9, y0 - 3.4, 48, 11.6, 1.4, accent);
    line(57, y0 + 3, 68, y0 + 3, 1.4, accent);
    // nota: etiqueta de riesgo, categoría, explicación y texto citado
    box(68, f.noteY, 28, 15, 1.4, accent);
    line(71, f.noteY + 3.6, 77, f.noteY + 3.6, 1.2, accent);
    line(71, f.noteY + 5, 77, f.noteY + 5, 1.2, accent);
    line(80, f.noteY + 4.3, 92, f.noteY + 4.3, 1.4, 0);
    line(71, f.noteY + 8.3, 92, f.noteY + 8.3, 1.5, 1);
    line(71, f.noteY + 10.6, 88, f.noteY + 10.6, 1.5, 1);
    line(71, f.noteY + 13, 83, f.noteY + 13, 1.2, 3);
  }

  // revisión humana de la cláusula de riesgo alto: un visto
  g = 1;
  m = true;
  dl = 0.8;
  ring(88, 17, 3, 3);
  line(86.4, 17, 87.6, 18.3, 1, 3);
  line(87.6, 18.3, 89.8, 15.7, 1, 3);

  return pts;
}

/** Instante (s) en que la cabeza de lectura da por revisada la cláusula k. */
export function reviewTime(k: number, start: number, step: number): number {
  return start + (k + 0.5) * step;
}

/** Posición vertical de la cabeza de lectura para el tiempo t (s desde el inicio de la lectura). */
export function scanY(t: number, step: number): number {
  return CLAUSE_TOP - 3 + (t / step) * CLAUSE_PITCH;
}

export const SCAN_X1 = 8;
export const SCAN_X2 = 58;
export const SCAN_END_Y = CLAUSE_TOP - 3 + CLAUSE_COUNT * CLAUSE_PITCH;

/* ───────────────────────────── Motor (solo navegador) ───────────────────────────── */

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;
/** Duración del ensamblado de puntos (s) y comienzo/paso de la lectura de cláusulas. */
const ASSEMBLE = 1.5;
const SCAN_START = 2.1;
const SCAN_STEP = 0.7;

/**
 * Monta la animación en un canvas. Devuelve la función de limpieza.
 * Respeta prefers-reduced-motion (fotograma final, sin animar) y se detiene fuera de pantalla.
 */
export function mountDots(root: HTMLElement, canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const context: CanvasRenderingContext2D = ctx;

  const pts = buildScene();
  const n = pts.length;
  const rand = rng(7);
  const tx = new Float32Array(n);
  const ty = new Float32Array(n);
  const sx = new Float32Array(n);
  const sy = new Float32Array(n);
  const delay = new Float32Array(n);
  const ox = new Float32Array(n);
  const oy = new Float32Array(n);
  const vx = new Float32Array(n);
  const vy = new Float32Array(n);
  pts.forEach((p, i) => {
    tx[i] = p.x;
    ty[i] = p.y;
    sx[i] = SCENE_W * 0.5 + (rand() - 0.5) * SCENE_W * 1.25;
    sy[i] = SCENE_H * 0.5 + (rand() - 0.5) * SCENE_H * 1.4;
    delay[i] = (p.x / SCENE_W) * 0.5 + rand() * 0.35;
  });

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cw = 0;
  let ch = 0;
  let dpr = 1;
  let scale = 1;
  let offX = 0;
  let offY = 0;
  let pointer: { x: number; y: number } | null = null;
  let start = 0;
  let running = false;
  let visible = false;
  let raf = 0;
  let began = false;

  function resize() {
    const r = root.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.max(1, Math.round(r.width));
    ch = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    scale = Math.min(cw / SCENE_W, ch / SCENE_H);
    offX = (cw - SCENE_W * scale) / 2;
    offY = (ch - SCENE_H * scale) / 2;
  }

  /** Dibuja el fotograma del instante t (s). Devuelve true si ya no hay nada que animar. */
  function draw(t: number): boolean {
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, cw, ch);
    let settled = true;
    const R = Math.max(40, scale * 12);
    const base = Math.max(0.9, scale * DOT_RADIUS);

    for (let s = 0; s < STYLES.length; s++) {
      context.fillStyle = STYLES[s].color;
      const r = base * STYLES[s].size;
      for (let i = 0; i < n; i++) {
        const p = pts[i];
        if (p.s !== s) continue;

        const k = reduce ? 1 : Math.min(1, Math.max(0, (t - delay[i]) / ASSEMBLE));
        const e = 1 - Math.pow(1 - k, 3);
        if (k < 1) settled = false;
        const x = offX + (sx[i] + (tx[i] - sx[i]) * e) * scale;
        const y = offY + (sy[i] + (ty[i] - sy[i]) * e) * scale;

        if (!reduce) {
          let ax = -ox[i] * 0.055;
          let ay = -oy[i] * 0.055;
          if (pointer) {
            const dx = x + ox[i] - pointer.x;
            const dy = y + oy[i] - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R * R && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const f = (1 - d / R) * (1 - d / R) * 5;
              ax += (dx / d) * f;
              ay += (dy / d) * f;
            }
          }
          vx[i] = (vx[i] + ax) * 0.84;
          vy[i] = (vy[i] + ay) * 0.84;
          ox[i] += vx[i];
          oy[i] += vy[i];
          if (Math.abs(ox[i]) > 0.02 || Math.abs(oy[i]) > 0.02) settled = false;
        }

        // lectura: las cláusulas pasan de tenues a nítidas y las señaladas aparecen
        let a = 1;
        if (p.g >= 0) {
          const rt = reviewTime(p.g, SCAN_START, SCAN_STEP) + p.dl;
          const r = reduce ? 1 : Math.min(1, Math.max(0, (t - rt) / 0.45));
          if (r < 1) settled = false;
          a = p.m ? r : 0.4 + 0.6 * r;
        }
        if (a <= 0.01) continue;
        context.globalAlpha = STYLES[s].alpha * a;
        context.beginPath();
        context.arc(x + ox[i], y + oy[i], r, 0, TAU);
        context.fill();
      }
    }

    // cabeza de lectura: una fila de puntos azules que baja por el documento
    if (!reduce) {
      const lt = t - SCAN_START;
      if (lt > -0.4) {
        const y = scanY(Math.max(lt, 0), SCAN_STEP);
        const fadeIn = Math.min(1, (lt + 0.4) / 0.4);
        const fadeOut = Math.min(1, Math.max(0, (SCAN_END_Y + 2 - y) / 4));
        const a = 0.7 * fadeIn * fadeOut;
        if (a > 0.01) {
          context.fillStyle = STYLES[3].color;
          context.globalAlpha = a;
          for (let sxp = SCAN_X1; sxp <= SCAN_X2; sxp += 1.8) {
            context.beginPath();
            context.arc(offX + sxp * scale, offY + Math.min(y, SCAN_END_Y + 2) * scale, base, 0, TAU);
            context.fill();
          }
        }
        if (fadeOut > 0 || fadeIn < 1) settled = false;
      } else {
        settled = false;
      }
    }
    context.globalAlpha = 1;
    return settled;
  }

  function frame(now: number) {
    if (!running) return;
    const settled = draw((now - start) / 1000);
    if (settled && !pointer) {
      running = false;
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function play() {
    if (reduce || running || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function pause() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  const onMove = (ev: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = ev.clientX - r.left;
    const y = ev.clientY - r.top;
    pointer = x >= -40 && y >= -40 && x <= r.width + 40 && y <= r.height + 40 ? { x, y } : null;
    if (pointer) play();
  };
  const onVisibility = () => (document.hidden ? pause() : play());

  resize();
  const ro = new ResizeObserver(() => {
    resize();
    if (reduce) draw(1e6);
    else if (!running) draw(began ? (performance.now() - start) / 1000 : -1);
  });
  ro.observe(root);

  if (reduce) {
    draw(1e6);
    return () => ro.disconnect();
  }

  draw(-1);
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) {
        if (!began) {
          began = true;
          start = performance.now();
        }
        play();
      } else {
        pause();
      }
    },
    { threshold: 0.2 },
  );
  io.observe(root);

  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
