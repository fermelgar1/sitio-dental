/**
 * Valida el contenido contra los esquemas zod y genera los JSON Schema que consume
 * el CMS para construir formularios. Corre en `prebuild`.
 *   - `content/clinic.json`             → `content/clinic.schema.json` (sin idioma)
 *   - `content/{locale}.json`           → `content/schema.json`
 *   - `content/blog/{locale}/{slug}.md` → `content/blog.schema.json` (frontmatter)
 *
 *   npm run content
 */
import { readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { clinicSchema, siteContentSchema } from "../src/content/schema.ts";
import { blogFrontmatterSchema, loadPosts } from "../src/content/blog.ts";

const root = new URL("../", import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const cms = read("cms.config.json");

const validators = {
  clinic(_locale, collection) {
    const result = clinicSchema.safeParse(read(collection.path));
    if (!result.success) throw new Error(`${collection.path}\n${z.prettifyError(result.error)}`);
    return [collection.path];
  },
  content(locale, collection) {
    const path = collection.path.replace("{locale}", locale);
    const result = siteContentSchema.safeParse(read(path));
    if (!result.success) throw new Error(`${path}\n${z.prettifyError(result.error)}`);
    return [path];
  },
  blog(locale) {
    return loadPosts(locale).map((p) => `content/blog/${locale}/${p.slug}.md${p.draft ? " (borrador)" : ""}`);
  },
};

let failed = false;
for (const collection of cms.collections) {
  const validate = validators[collection.name];
  if (!validate) throw new Error(`cms.config.json: colección sin validador: ${collection.name}`);
  for (const locale of collection.i18n ? cms.locales : [cms.defaultLocale]) {
    try {
      for (const path of validate(locale, collection)) console.log(`✓ ${path}`);
    } catch (error) {
      failed = true;
      console.error(`✗ ${error.message}`);
    }
  }
}
if (failed) process.exit(1);

const write = (path, schema, options = {}) => {
  const json = z.toJSONSchema(schema, { target: "draft-2020-12", ...options });
  writeFileSync(new URL(path, root), JSON.stringify(json, null, 2) + "\n");
  console.log(`✓ ${path}`);
};
write("content/clinic.schema.json", clinicSchema);
write("content/schema.json", siteContentSchema);
// `io: "input"`: `draft` tiene default, así que es opcional en el archivo.
write("content/blog.schema.json", blogFrontmatterSchema, { io: "input" });
