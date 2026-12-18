/**
 * Comprobación mínima de SEO/descubribilidad sobre el resultado de `next build`.
 * No añade dependencias: usa node:assert y node:fs. Uso: `npm run build && npm run check:seo`.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");
const SITE = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://shield.yourd4ta.com").replace(/\/+$/, "");

let failures = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (err) {
    failures += 1;
    console.error(`FAIL ${name}\n     ${err.message}`);
  }
}

for (const f of [".next/server/app/index.html", ".next/server/app/robots.txt.body", ".next/server/app/sitemap.xml.body"]) {
  assert.ok(existsSync(join(root, f)), `Falta ${f}: ejecuta antes "npm run build".`);
}

const html = read(".next/server/app/index.html");
const robots = read(".next/server/app/robots.txt.body");
const sitemap = read(".next/server/app/sitemap.xml.body");
const llms = read("public/llms.txt").replace(/\r\n/g, "\n"); // checkout con autocrlf en Windows

check("portada: <title> con seoTitle de producto", () => {
  assert.match(html, /<title>Segunda lectura de un contrato antes de firmar — D4TA Shield<\/title>/);
});

check("portada: description ≤160 caracteres", () => {
  const m = html.match(/<meta name="description" content="([^"]*)"/);
  assert.ok(m, "sin meta description");
  assert.ok(m[1].length > 0 && m[1].length <= 160, `longitud ${m[1].length}`);
});

check("portada: canonical, Open Graph y Twitter", () => {
  assert.match(html, /<link rel="canonical" href="[^"]+"/);
  assert.ok(html.includes(`<meta property="og:image" content="${SITE}/og.png"/>`));
  assert.ok(html.includes('<meta property="og:image:width" content="1200"/>'));
  assert.ok(html.includes('<meta property="og:image:height" content="630"/>'));
  assert.ok(html.includes('<meta property="og:locale" content="es_ES"/>'));
  assert.ok(html.includes('<meta property="og:site_name" content="D4TA Shield"/>'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image"/>'));
  assert.ok(html.includes('<meta name="theme-color" content="#070a14"/>'));
});

check("portada: texto indexable (h1, h2 y límites) en HTML de servidor", () => {
  assert.match(html, /<h1[^>]*>Segunda lectura de un contrato antes de firmar<\/h1>/);
  for (const h of ["Qué hace", "Para quién es", "Límites"]) assert.ok(html.includes(`>${h}</h2>`), `falta h2 ${h}`);
  assert.ok(html.includes("no sustituye a un abogado"));
});

check("portada: JSON-LD SoftwareApplication sin offers", () => {
  const m = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  assert.ok(m, "sin JSON-LD");
  const data = JSON.parse(m[1]);
  assert.equal(data["@type"], "SoftwareApplication");
  assert.equal(data.name, "D4TA Shield");
  assert.equal(data.applicationCategory, "BusinessApplication");
  assert.equal(data.operatingSystem, "Web");
  assert.equal(data.inLanguage, "es");
  assert.equal(data.publisher["@type"], "Organization");
  assert.ok(data.publisher.sameAs.includes("https://www.linkedin.com/company/d4ta/"));
  assert.equal("offers" in data, false);
});

check("robots: Allow /, rutas privadas, bots de IA y Sitemap", () => {
  assert.match(robots, /User-Agent: \*\nAllow: \//);
  for (const p of ["/dashboard", "/contracts", "/discrepancies", "/api"]) {
    assert.ok(robots.includes(`Disallow: ${p}\n`), `falta Disallow ${p}`);
  }
  for (const bot of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
    assert.ok(robots.includes(`User-Agent: ${bot}`), `falta ${bot}`);
  }
  assert.ok(robots.includes(`Sitemap: ${SITE}/sitemap.xml`));
});

check("sitemap: solo URLs públicas", () => {
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, [`${SITE}/`]);
});

check("llms.txt: estructura y enlaces", () => {
  assert.ok(llms.startsWith("# D4TA Shield\n"));
  assert.match(llms, /\n> .+/);
  assert.ok(llms.includes("no sustituye a un abogado"));
  assert.ok(llms.includes("https://yourd4ta.com/"));
  assert.ok(llms.includes("https://yourd4ta.com/productos/shield"));
});

check("og.png existe", () => {
  assert.ok(existsSync(join(root, "public/og.png")));
});

check("middleware no intercepta robots.txt, sitemap.xml ni llms.txt", () => {
  const manifest = JSON.parse(read(".next/server/middleware-manifest.json"));
  const matchers = manifest.middleware["/"].matchers.map((m) => new RegExp(m.regexp));
  for (const path of ["/robots.txt", "/sitemap.xml", "/llms.txt", "/og.png", "/"]) {
    assert.equal(matchers.some((re) => re.test(path)), false, `el middleware intercepta ${path}`);
  }
  for (const path of ["/dashboard", "/contracts/1", "/discrepancies", "/login"]) {
    assert.equal(matchers.some((re) => re.test(path)), true, `el middleware dejó de proteger ${path}`);
  }
});

check("rutas privadas y /login: noindex en metadata", () => {
  const login = read(".next/server/app/login.html");
  assert.match(login, /<meta name="robots" content="noindex, nofollow"\/>/);
  assert.match(login, /<title>Acceso · D4TA Shield<\/title>/);
  for (const page of ["dashboard", "discrepancies"]) {
    const h = read(`.next/server/app/${page}.html`);
    assert.match(h, /<meta name="robots" content="noindex, nofollow"\/>/, `${page} sin noindex`);
  }
});

if (failures > 0) {
  console.error(`\n${failures} comprobación(es) fallida(s).`);
  process.exit(1);
}
console.log("\nTodas las comprobaciones SEO han pasado.");
