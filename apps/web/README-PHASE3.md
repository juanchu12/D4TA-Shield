# Fase 3 — Frontend Next.js D4TA Shield

UI con la marca D4TA (azul `#2B62E3` sobre noche `#070A14`), diseño plano y disclaimer legal persistente.

## Pantallas

- `/` — Portada pública: hero con lienzo de puntos (un documento cuyas cláusulas se van revisando), cómo funciona en pasos, funciones, reglas, ejemplo rotulado «Ejemplo», para quién es, límites y CTA. Texto indexable, canonical y JSON-LD.
- `/login` — Acceso con JWT por tenant. Sin credenciales precargadas.
- `/dashboard` — Lista de contratos (tabla en escritorio, tarjetas en móvil), cifras, subida de borrador y estados de carga, vacío y error.
- `/contracts/[id]` — Documento por cláusulas con filtro de riesgo, detalle de la cláusula seleccionada y «Marcar como revisada».
- `/discrepancies` — Cláusulas con revisión prioritaria (reglas ≠ modelo de lenguaje, o modelo sin texto citado), agrupadas por contrato.
- `not-found` y `error` — Pantallas de página no encontrada y de error inesperado (noindex).

## Sistema de componentes

Todo vive en `app/globals.css` (clases reutilizables) y `components/`:

| Pieza | Dónde | Uso |
|-------|-------|-----|
| Botones `.btn`, `.btn--secondary`, `.btn--quiet`, `.btn--sm/lg` | `globals.css` | Objetivo táctil ≥44 px, foco visible |
| Formularios `.field`, `.input` | `globals.css` | Borde de control con contraste ≥3:1 |
| Superficies `.surface`, avisos `.notice` | `globals.css`, `Panel`, `Notice` | Planas, sin borde ni sombra |
| Etiquetas `.badge`, `RiskBadge` | `globals.css`, `components/RiskBadge.tsx` | El riesgo siempre lleva texto, no solo color |
| Tabla `.data-table` | `globals.css` | Se convierte en tarjetas por debajo de 860 px (`data-label`) |
| `PageHead`, `Loading`, `EmptyState`, `Notice` | `components/feedback.tsx` | Cabecera, carga, vacío con acción y error |
| `ClauseResult` | `components/ClauseResult.tsx` | Resultado de una cláusula (lo usan el detalle, discrepancias y el ejemplo de la portada) |
| `AppShell` | `components/AppShell.tsx` | Barra superior, navegación y aviso legal del área privada |
| Etiquetas de la API | `lib/labels.ts` | Categorías, estados, capa de detección y fechas en español |

### Lienzo de puntos de la portada

- `lib/dots.ts`: `buildScene()` (pura y determinista) y `mountDots()` (motor canvas 2D, sin dependencias).
- `components/DocumentScene.tsx` (servidor): el fotograma final como SVG estático. Es lo que se ve sin JavaScript o mientras carga.
- `components/DotsHero.tsx` (cliente): monta el canvas, lo pausa fuera de pantalla y respeta `prefers-reduced-motion` (muestra el fotograma final sin animar).

## Brand

- Azul `#2B62E3` (hover `#1F4FC0`, texto/enlaces `#6F9BFF`), noche `#070A14`; sin degradados, sombras decorativas, blur ni fuente mono
- Severidad: ámbar (medio), coral (alto) — separado del azul de marca
- Tipografías: Bricolage Grotesque y Plus Jakarta Sans; texto mínimo 13 px

## Desarrollo

```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

Comprobaciones: `npx tsc --noEmit`, `npm run build` y `npm run check:seo`.

Build Cloudflare Pages: `npm run pages:build && npm run deploy`

## Decisiones

- Disclaimer visible en shell autenticado y en login — no descartable silenciosamente.
- "Marcar como revisada" solo en cláusulas de riesgo alto; genera auditoría en Symfony.
- Sin veredicto agregado de contrato en ninguna pantalla.
- El login ya no precarga la cuenta demo ni la muestra en el HTML público. Las cuentas de `app:seed-demo` siguen existiendo en la API; si se quiere un acceso demo público, es una decisión de producto (ver el informe del PR).
- El contenido describe solo lo que hace el código: siete reglas deterministas + modelo de lenguaje, discrepancias y revisión humana auditada. No se afirma que cite leyes o sentencias ni que compare con plantillas aprobadas.
