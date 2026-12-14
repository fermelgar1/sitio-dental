@AGENTS.md

# Sitio dental · Sitio B (Giovanny López Odontología Integral)

Landing del consultorio, creada desde la base de `fermelgar1/portafolio` (Sitio A). Next.js 16 App Router con `output: "export"` (SSG puro, sin servidor) + Tailwind v4. Bilingüe ES/EN. Objetivo: Lighthouse 98–100 y SEO/GEO local. Repo: `fermelgar1/sitio-dental` (cuenta personal; nunca `fernandomelgar1`). Mejoras genéricas de la base se proponen también en Sitio A.

## Comandos
- `npm run dev` → http://localhost:3000/es/
- `npm run build` → `out/` (verifica que todo sea estático)
- `npm run lint`

## Arquitectura (contenido desacoplado del código)
- `src/config/site.config.ts` — doctores, redes, rating, `routes` (alimenta sitemap/llms), helpers `localizedUrl`, `whatsappHref`. Nombre, teléfono, WhatsApp, dirección, zona horaria y horario vienen de `content/clinic.json` (colección CMS `clinic`, sin idioma, `clinicSchema`)
- `/clinic.json` y `/clinic.en.json` (`src/lib/clinic-data.ts`, validado con zod) — datos para la recepcionista de voz (`fermelgar1/elevenlabs-voice-agent`): clínica + grupo `assistant` + `services[].durationMinutes/bookable`
- `src/config/theme.config.ts` — colores → variables `--theme-*` inyectadas en `<head>` → utilidades Tailwind (`bg-surface`, `text-ink`, `bg-brand`…) definidas en `src/app/globals.css`
- `src/config/schema.config.ts` — grafo JSON-LD (`businessType: "Dentist"`; doctores como `Person`)
- `content/{es,en}.json` — textos (los edita el CMS); esquema zod en `src/content/schema.ts` (tipos vía `z.infer`), validado al cargar en `src/content/index.ts` y por `npm run content` (prebuild, genera `content/schema.json`). `cms.config.json` = contrato con `fermelgar1/cms` (sitio `sitio-dental`)
- `content/blog/{es,en}/{slug}.md` — blog (frontmatter zod en `src/content/blog.ts` → `content/blog.schema.json`; Markdown GFM sin HTML crudo); rutas `[lang]/blog` y `[lang]/blog/[slug]`, entradas en sitemap/llms-full
- Imágenes del CMS: campos `image()` (`src/content/image.ts`, `{src, alt}`, `widget: "image"`) → `scripts/media.mjs` (`npm run media`, en predev/prebuild) valida origen `CMS_MEDIA_ORIGIN`, descarga a `.cache/media/`, genera AVIF/WebP + og JPEG con sharp en `public/media/` y el manifiesto `.cache/media-manifest.json` → `<CmsImage>` / `cmsOgImage()` (`src/lib/media.ts`; lectura del manifiesto en `src/content/media.ts`). Imágenes del cuerpo Markdown: `bodyImageUrls` las recolecta para media.mjs, `renderPost()` las emite como `<picture>` y llms-full usa la URL del sitio
- `src/lib/llms.ts` — genera `/llms.txt` y `/llms-full.txt` (route handlers `force-static`)
- `src/app/[lang]/` — root layout + página por idioma; `marca/` = manual de marca interno (noindex, fuera del sitemap); `src/app/(root)/` — `/` redirige a `/es/`
- `src/components/` — secciones semánticas; Server Components por defecto. Client components: `VoiceWidget` (recepcionista ElevenLabs, carga diferida; botones vía `data-voice-open`) y la isla de agenda `components/booking/` (solo en `/[lang]/agendar/` y `agendar/gestionar/`; API pública del backend + Turnstile, config en `booking` de `site.config.ts` vía `NEXT_PUBLIC_BOOKING_API_URL`/`NEXT_PUBLIC_TURNSTILE_SITE_KEY`; sin ellas, CTA "Agendar cita" → WhatsApp). Datos derivados (horario, FAQ resueltas, `TODO` pendientes) en `src/lib/clinic.ts`.

## Reglas
- Nada de features que requieran servidor (Server Actions, cookies, headers, rewrites, `next/image` con loader por defecto).
- Un solo `<h1>` por página; secciones con `Section` (h2 + aria-labelledby).
- Textos nunca hardcodeados en componentes: van en `content/*.json`.
- No inventar métricas ni datos del consultorio (precios, reseñas, cédulas, horarios, casos); dejar `TODO`. Contenido de salud: sin promesas de resultados ni diagnósticos.
- Mínimo JS en cliente (p. ej. acordeón con `<details>`).

## Eficiencia de tokens (obligatorio)
- **Agentes/subagentes: NO usar** salvo que el usuario lo pida. El repo es pequeño; buscar con `grep`/`find` directo. Si se pide uno, usar `model: haiku` para búsquedas y darle un prompt cerrado con el formato de respuesta esperado.
- **Leer lo mínimo:** `grep -n` antes de `Read`; usar `offset/limit` en archivos largos; no releer un archivo tras editarlo; no leer `es.json` y `en.json` completos si basta uno (misma forma, ver `schema.ts`); no leer `content/schema.json` (generado).
- **No leer:** `node_modules` (salvo `grep` puntual en `node_modules/next/dist/docs/` ante dudas de API), `out/`, `.next/`, `package-lock.json`, el Google Doc del plan (su alcance ya está en los issues).
- **Salidas de comandos recortadas:** `npm run build 2>&1 | tail -15`, `npm run lint 2>&1 | tail -5`, `git log --oneline -5`. Nunca volcar HTML de `out/`; usar `grep -c`/`grep -o`.
- **Paralelizar** llamadas independientes en un solo turno; agrupar ediciones mecánicas en un solo comando.
- **No re-verificar** lo ya establecido: la cuenta `fermelgar1` y las credenciales están configuradas en `.git/config` (solo revisar si un push falla).
- **Preguntar solo si bloquea**; si hay un default razonable, aplicarlo y mencionarlo.
- **Respuestas cortas:** qué cambió, resultado de lint/build y siguiente paso. Sin repetir código en el chat.
- Al terminar un issue, sugerir `/clear` antes del siguiente.

## Hechos de Next 16 ya verificados (no re-investigar)
- `PageProps<"/[lang]">` y `LayoutProps<...>` son globales (no importar). `params` es Promise.
- Route handlers y `robots.ts`/`sitemap.ts` necesitan `export const dynamic = "force-static"` con export estático.
- Múltiples root layouts (`[lang]` y `(root)`) funcionan. `metadata.other` no genera `http-equiv`; usar `<meta httpEquiv>` en JSX.
- Tailwind v4 entra vía loader `@tailwindcss/turbopack` en `next.config.ts` (no hay postcss.config).

## Flujo de trabajo
- Trabajo por issues de GitHub, uno por sesión, gastando los mínimos tokens: `gh issue view N`, leer solo los archivos necesarios.
- Rama `issue-N-slug`; commit con `Closes #N`; correr `npm run lint && npm run build` antes de commit.
- Placeholders pendientes: `grep -rn TODO src`.
