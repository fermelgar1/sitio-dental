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

## CMS (fermelgar1/cms)

Editor en https://cms.fernandomelgar.dev. Flujo: editar → "Guardar" (local) → "Publicar" = un commit en `main` vía GitHub App → CI (`npm run media` + build) → deploy en Cloudflare.

- Contrato: `cms.config.json` (singleton `content/{locale}.json` + folder `content/blog/{locale}/*.md`); esquemas generados con `npm run content` (`content/schema.json`, `content/blog.schema.json`). Tras cambiar `src/content/schema.ts` o `blog.ts`, regenerarlos y commitearlos.
- Imágenes: el CMS guarda URLs `https://cms.fernandomelgar.dev/media/sitio-dental/<sha256>.<ext>`; el build las descarga y optimiza y falla con cualquier otro origen.
- Alta (una vez): instalar la GitHub App del CMS en este repo (contents: write, deployments: read) y registrar el sitio desde el CMS (admin → "Registrar un sitio": `fermelgar1/sitio-dental`, rama `main`, `cms.config.json`). Invitar editores desde "Miembros".

## Deploy (GitHub Actions → Cloudflare Workers, static assets)

`.github/workflows/ci.yml`: en cada PR corre lint + build (incluye `npm run media`: imágenes del CMS → AVIF/WebP, con caché de `.cache/media`); en cada push a `main` además despliega `out/` con `wrangler deploy` (lee `wrangler.jsonc`). Se usa Workers static assets —el reemplazo recomendado de Pages— con los mismos `_redirects`/`_headers`.

Configurar una vez (repo → Settings → Secrets and variables → Actions):
- Secreto `CLOUDFLARE_API_TOKEN` (plantilla *Edit Cloudflare Workers*).
- Variables `CLOUDFLARE_ACCOUNT_ID` y `NEXT_PUBLIC_SITE_URL=https://<dominio>` (TODO: dominio real; mientras falte cualquiera de las dos, el job `deploy` se omite) y `CMS_MEDIA_ORIGIN=https://cms.fernandomelgar.dev`.
- Si el Worker estaba conectado a Git en Cloudflare (Workers Builds), desconectarlo para no desplegar dos veces.

Estado del deploy para el CMS:
- GitHub registra cada deploy en el environment `production`: `GET /repos/fermelgar1/sitio-dental/deployments?environment=production&sha=<commit>` + `…/deployments/{id}/statuses` (`in_progress` / `success` / `failure`).
- El sitio publica `/version.json` (`{ sha, builtAt }`, `no-store`): cuando `sha` coincide con el commit del CMS, el cambio ya está en línea.

`public/_redirects` hace el 301 de `/` → `/es/` y `public/_headers` añade cabeceras de seguridad y caché inmutable para `/_next/static/*`.

Dominio: TODO. Al tenerlo, declararlo en `wrangler.jsonc` (`routes` con `custom_domain`, `workers_dev: false`). `www` → apex: Rules → Redirect Rules (301, conservar ruta y query).
