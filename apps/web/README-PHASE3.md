# Fase 3 — Frontend Next.js D4TA Shield

UI con la marca D4TA (azul `#2B62E3` sobre noche `#070A14`), diseño plano y disclaimer legal persistente.

## Pantallas

- `/` — Portada pública (texto indexable, canonical, JSON-LD)
- `/login` — JWT por tenant
- `/dashboard` — Lista de contratos + upload
- `/contracts/[id]` — Documento con cláusulas resaltadas + panel lateral + botón "Marcar como revisada"
- `/discrepancies` — Comparador de discrepancias regla vs LLM

## Brand

- Azul `#2B62E3` (hover `#1F4FC0`, texto/enlaces `#6F9BFF`), noche `#070A14`; sin degradados ni sombras decorativas
- Severidad: ámbar (medio), coral (alto) — separado del azul de marca
- Tipografías: Bricolage Grotesque y Plus Jakarta Sans; texto mínimo 13 px

## Desarrollo

```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

Build Cloudflare Pages: `npm run pages:build && npm run deploy`

## Decisiones

- Disclaimer visible en shell autenticado y en login — no descartable silenciosamente.
- "Marcar como revisada" solo en cláusulas de riesgo alto; genera auditoría en Symfony.
- Sin veredicto agregado de contrato en ninguna pantalla.
