/** Clases compartidas de botones (Tailwind). El acento cálido se reserva para agendar. */
const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold transition-colors lift";

/** Agendar cita (WhatsApp): acento cálido con texto azul marino (AA 5.88). */
export const btnBook = `${base} bg-accent text-accent-ink hover:bg-accent-hover`;

/** Acción primaria (recepcionista, WhatsApp de doctor). */
export const btnPrimary = `${base} bg-brand text-brand-ink hover:bg-brand-hover`;

/** Acción secundaria sobre fondo claro. */
export const btnOutline = `${base} border border-line bg-card text-ink-strong hover:border-brand hover:text-brand-hover`;

/** Tarjeta blanca redondeada con sombra discreta. */
export const card = "rounded-card border border-line bg-card shadow-soft";
