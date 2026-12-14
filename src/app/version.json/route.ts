export const dynamic = "force-static";

/**
 * Estado del deploy para el CMS (#5): commit y hora del build publicado. El CMS compara `sha`
 * con el commit que acaba de crear para saber si el cambio ya está en línea.
 * `GITHUB_SHA` lo pone GitHub Actions (único pipeline de producción); `WORKERS_CI_COMMIT_SHA`,
 * Workers Builds si se usara; en builds locales queda `null`.
 */
export function GET() {
  return Response.json({
    sha: process.env.GITHUB_SHA ?? process.env.WORKERS_CI_COMMIT_SHA ?? null,
    builtAt: new Date().toISOString(),
  });
}
