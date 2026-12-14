/**
 * Tokens de diseño. Se inyectan como variables CSS en <html> y Tailwind los
 * consume vía `@theme inline` en globals.css (bg-surface, text-ink, bg-brand…).
 *
 * Paleta del consultorio (teal + azul marino, acento cálido solo para agendar).
 * Contrastes verificados (WCAG AA): blanco/brand 5.01 · blanco/brandHover 7.58 ·
 * inkStrong/accent 5.88 (el texto sobre accent SIEMPRE es inkStrong; blanco no pasa) ·
 * brand/surface 4.78 · inkMuted/surface 5.08 · inkMuted/card 5.33 · blanco/inkStrong 11.90 ·
 * accent/inkStrong 5.88.
 */

/** Escala de marca 50–950 alrededor de #0E7C7B (600). */
const brandScale = {
  50: "#eef8f8",
  100: "#e6f4f3",
  200: "#bfe5e3",
  300: "#9fe0de",
  400: "#4fb3b1",
  500: "#1f9493",
  600: "#0e7c7b",
  700: "#0a5e5d",
  800: "#0b4a4a",
  900: "#0c3d3d",
  950: "#042424",
} as const;

export const themeConfig = {
  colors: {
    /** Fondo general */
    surface: "#f7fafa",
    /** Fondo de secciones alternas */
    surfaceRaised: "#eef5f5",
    /** Tarjetas */
    card: "#ffffff",
    /** Bordes de tarjetas */
    line: "#e2ecec",
    /** Texto principal */
    ink: "#1c2b33",
    /** Texto secundario (AA sobre surface y card) */
    inkMuted: "#5a6e78",
    /** Títulos, header/footer y banda de la recepcionista */
    inkStrong: "#123b4f",
    /** Botones primarios y enlaces (blanco encima ≥ 4.5:1) */
    brand: brandScale[600],
    /** Hover de `brand` */
    brandHover: brandScale[700],
    /** Texto sobre `brand` */
    brandInk: "#ffffff",
    /** Acento cálido: SOLO CTAs de agendar y estrellas (texto encima: inkStrong) */
    accent: "#f2a65a",
    /** Hover del acento */
    accentHover: "#e8913a",
    /** Texto sobre `accent` */
    accentInk: "#123b4f",
    /** Estados (manual de marca) */
    negative: "#b02b27",
    positive: "#1e7546",
  },
  brandScale,
  /**
   * Escala tipográfica fluida. Se expone como `text-display` (h1), `text-heading` (h2) y `text-lead`.
   */
  typeScale: {
    display: { size: "clamp(2.375rem, 1.7rem + 3.4vw, 4rem)", lineHeight: "1.08" },
    heading: { size: "clamp(1.875rem, 1.55rem + 1.6vw, 2.625rem)", lineHeight: "1.15" },
    lead: { size: "clamp(1.125rem, 1.05rem + 0.35vw, 1.3rem)", lineHeight: "1.6" },
  },
  radius: "1.25rem",
  /** Color de la barra del navegador móvil */
  themeColor: "#123b4f",
} as const;

const toKebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** Declaraciones CSS `--theme-*` listas para inyectar en :root. */
export function themeCssVariables() {
  const vars = Object.entries(themeConfig.colors).map(
    ([key, value]) => `--theme-${toKebab(key)}:${value}`,
  );
  for (const [step, value] of Object.entries(themeConfig.brandScale)) {
    vars.push(`--theme-brand-${step}:${value}`);
  }
  for (const [name, { size, lineHeight }] of Object.entries(themeConfig.typeScale)) {
    vars.push(`--theme-text-${name}:${size}`, `--theme-text-${name}-lh:${lineHeight}`);
  }
  vars.push(`--theme-radius:${themeConfig.radius}`);
  return `:root{${vars.join(";")}}`;
}
