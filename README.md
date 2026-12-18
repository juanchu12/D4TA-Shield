# D4TA Shield (monorepo)

Analista de riesgo contractual — segunda lectura antes de la firma, no sustituto de asesoría legal.

| Package | Role |
|---------|------|
| [`packages/shield-engine`](packages/shield-engine) | FastAPI — extracción, segmentación, reglas + LLM |
| [`apps/api`](apps/api) | Symfony — tenants, JWT, auditoría, proxy al motor |
| [`apps/web`](apps/web) | Next.js 15 UI (Cloudflare Pages) |
| [`infra`](infra) | Docker Compose full stack |

## Product identity

- **Name:** D4TA Shield · **Category:** LegalTech · **Accent:** azul D4TA `#2B62E3` sobre noche `#070A14`
- **Pipeline:** PDF/DOCX → cláusulas → reglas + LLM → discrepancias → revisión humana auditada

## Architecture

```
Cloudflare Pages (web) → Symfony API → FastAPI engine
                              └─ PostgreSQL
```

## Quick start (local)

### 1. Motor Python

```bash
cd packages/shield-engine
python -m venv .venv && .venv/Scripts/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn shield_engine.api.main:app --reload --port 8080
pytest
```

### 2. Symfony API

```bash
cd apps/api
composer install
cp .env.example .env
php bin/console doctrine:schema:update --force
php bin/console app:seed-demo
php -S 0.0.0.0:8000 -t public
```

### 3. Frontend

```bash
cd apps/web
npm install
cp .env.example .env.local
npm run dev
```

El login no precarga ninguna cuenta. En local, escribe a mano una de las cuentas que crea `php bin/console app:seed-demo` (ver [README-DEPLOY.md](README-DEPLOY.md)). Pantallas y sistema de componentes: [Fase 3 — Frontend](apps/web/README-PHASE3.md).

### Full stack Docker

```bash
cd infra && cp ../.env.example .env && docker compose up --build
```

**Deploy:** [README-DEPLOY.md](README-DEPLOY.md)

## SEO y descubribilidad

La web pública (`apps/web`) es indexable solo en la portada `/`; `/login` y las pantallas tras login llevan `noindex`.

| Fichero | Qué hace |
|---------|----------|
| `apps/web/lib/seo.ts` | Única fuente de dominio, título, descripción, OG, JSON-LD, rutas privadas y bots de IA |
| `apps/web/app/layout.tsx` | `metadataBase`, title con template, Open Graph, Twitter, `themeColor` |
| `apps/web/app/page.tsx` | Portada con texto indexable (h1, qué hace, para quién, límites), canonical y JSON-LD `SoftwareApplication` |
| `apps/web/app/robots.ts` | `robots.txt` (Allow `/`, rutas privadas bloqueadas, bots de IA permitidos, `Sitemap`) |
| `apps/web/app/sitemap.ts` | `sitemap.xml` solo con URLs públicas reales |
| `apps/web/public/llms.txt` | Resumen para asistentes de IA (estático) |
| `apps/web/public/og.png` | Imagen Open Graph 1200×630 |

**Cambiar el dominio:** define `NEXT_PUBLIC_SITE_URL` en el build (sin barra final; por defecto `https://shield.yourd4ta.com`) y actualiza a mano las URLs de `public/llms.txt`, que es un fichero estático.

**Rutas noindex:** `/login` y todo `app/(app)` (`/dashboard`, `/contracts`, `/discrepancies`) exportan `robots: { index: false, follow: false }`. `/login` se deja rastreable a propósito para que los buscadores lean el `noindex`. Si añades una ruta dentro de `app/(app)`, añade su prefijo a `PRIVATE_PATHS` en `lib/seo.ts`.

**Comprobación:** `cd apps/web && npm run build && npm run check:seo` valida metadatos, JSON-LD, robots, sitemap, llms.txt y que el middleware no intercepta esos ficheros.
## Phase READMEs

- [Fase 1 — Motor](packages/shield-engine/README-PHASE1.md)
- [Fase 2 — Symfony](apps/api/README-PHASE2.md)
- [Fase 3 — Frontend](apps/web/README-PHASE3.md)
