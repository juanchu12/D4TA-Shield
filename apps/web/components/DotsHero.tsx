"use client";

import { useEffect, useRef, useState } from "react";
import { mountDots } from "@/lib/dots";

/**
 * Lienzo de la portada. Los `children` son el fotograma final estático (SVG renderizado en
 * servidor): se ven sin JavaScript y mientras carga; al montar el canvas pasan a ocultarse.
 * Es decorativo (aria-hidden): todo el contenido real está en el HTML de la página.
 */
export function DotsHero({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const stop = mountDots(root, canvas);
    setLive(true);
    return () => {
      stop();
      setLive(false);
    };
  }, []);

  return (
    <div ref={rootRef} className={`hero-art${live ? " is-live" : ""}`} aria-hidden="true">
      {children}
      <canvas ref={canvasRef} className="hero-art__canvas" />
    </div>
  );
}
