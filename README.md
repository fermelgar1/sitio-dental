# Sitio dental · Giovanny López Odontología Integral (Sitio B)

Sitio estático bilingüe (ES/EN) con Next.js (App Router, `output: "export"`) y Tailwind CSS v4, optimizado para SEO técnico, Core Web Vitals y GEO. Parte de la base de `fermelgar1/portafolio` (Sitio A).

```bash
npm install
npm run dev      # http://localhost:3000/es/
npm run build    # genera /out (HTML estático)
```

## Dónde se cambia cada cosa
| Qué | Archivo |
|---|---|
| Negocio, contacto, ubicación, redes, dominio, rutas | `src/config/site.config.ts` |
| Colores / radios (variables CSS → Tailwind) | `src/config/theme.config.ts` |
| JSON-LD (Dentist, Person, WebSite, FAQPage, Blog) | `src/config/schema.config.ts` |
| Textos por idioma | `content/{es,en}.json` (esquema zod en `src/content/schema.ts`; `npm run content` valida y genera `content/schema.json`) |

Generado en build: `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap.xml` (con hreflang).

Dominio: `NEXT_PUBLIC_SITE_URL=https://tu-dominio.com npm run build`. Busca `TODO` para los placeholders pendientes.

## Deploy (Cloudflare Workers, static assets)

1. Cloudflare → Workers & Pages → Create → Import a repository → `fermelgar1/sitio-dental`.
2. Build command: `npm run build`. Deploy command: `npx wrangler deploy` (lee `wrangler.jsonc`, que sirve `out/`).
3. Settings → Build → Variables (de *build*, no de runtime): `NEXT_PUBLIC_SITE_URL=https://<dominio>` (TODO: dominio real del consultorio). Node se fija con `.node-version` (22).
4. Cada push a `main` despliega a producción; las demás ramas generan preview.

`public/_redirects` hace el 301 de `/` → `/es/` y `public/_headers` añade cabeceras de seguridad y caché inmutable para `/_next/static/*`.

Dominio: TODO. Al tenerlo, declararlo en `wrangler.jsonc` (`routes` con `custom_domain`, `workers_dev: false`). `www` → apex: Rules → Redirect Rules (301, conservar ruta y query).
