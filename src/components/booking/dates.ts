/**
 * Fechas de agenda con `Intl` (sin librerías). Los días `YYYY-MM-DD` y horas `HH:MM` del backend ya
 * están en hora local del consultorio: se representan como fechas UTC y se formatean con `timeZone: "UTC"`
 * para que la zona del navegador no las desplace.
 */

const toUtc = (date: string, time = "00:00") => {
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, h, min));
};

/** Hoy (`YYYY-MM-DD`) en la zona del consultorio. */
export function todayIn(timezone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** Próximos días abiertos desde hoy (incluido) dentro del horizonte de agenda. */
export function upcomingDays(timezone: string, openDays: number[], horizonDays: number) {
  const start = toUtc(todayIn(timezone));
  const days: string[] = [];
  for (let i = 0; i <= horizonDays; i++) {
    const d = new Date(start.getTime() + i * 86_400_000);
    if (openDays.includes(d.getUTCDay())) days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export const formatDay = (date: string, tag: string) =>
  new Intl.DateTimeFormat(tag, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(toUtc(date));

export const formatTime = (date: string, time: string, tag: string) =>
  new Intl.DateTimeFormat(tag, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(toUtc(date, time));

export const formatWhen = (date: string, time: string, tag: string) =>
  new Intl.DateTimeFormat(tag, { dateStyle: "full", timeStyle: "short", timeZone: "UTC" }).format(toUtc(date, time));
