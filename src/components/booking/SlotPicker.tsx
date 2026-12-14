"use client";

import { useEffect, useMemo, useState } from "react";
import { BookingError, bookingApi, type ErrorKey, type Slot } from "./api";
import { formatDay, formatTime, upcomingDays } from "./dates";
import type { BookingProps } from "./types";

const chip =
  "cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-brand has-checked:border-brand has-checked:bg-brand has-checked:text-brand-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand";

/** Grupo de opciones (radios nativos con estilo de chip): accesible con teclado y lector de pantalla. */
export function ChoiceGroup({
  legend,
  name,
  options,
  value,
  onChange,
  scroll,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  value: string | null;
  onChange: (value: string) => void;
  /** Una sola fila desplazable (días). */
  scroll?: boolean;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-display text-lg font-bold text-ink-strong">{legend}</legend>
      <div className={`mt-3 flex gap-2 ${scroll ? "overflow-x-auto pb-2" : "flex-wrap"}`}>
        {options.map((o) => (
          <label key={o.value} className={`${chip} shrink-0 whitespace-nowrap`}>
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const slotKey = (s: Slot) => `${s.date}T${s.time}`;

/**
 * Día → horario libre. Consulta los huecos del día elegido a la API (Calendar es la fuente:
 * lo que el dentista bloquea ya no aparece). Avisa cambios por `aria-live`.
 */
export function SlotPicker({
  props,
  serviceId,
  dentistId,
  value,
  onChange,
  names,
}: {
  props: BookingProps;
  serviceId: string;
  /** `null` = cualquier dentista. */
  dentistId: string | null;
  value: Slot | null;
  onChange: (slot: Slot | null) => void;
  names: { day: string; slot: string };
}) {
  const { t, localeTag } = props;
  const days = useMemo(() => upcomingDays(props.timezone, props.openDays, props.horizonDays), [props]);
  const api = useMemo(() => bookingApi(props.apiUrl), [props.apiUrl]);
  const [day, setDay] = useState<string | null>(null);
  // Resultado por consulta: si la clave no coincide con la actual, se está cargando.
  const key = day ? `${serviceId}|${dentistId ?? ""}|${day}` : null;
  const [result, setResult] = useState<{ key: string; slots: Slot[]; error?: ErrorKey } | null>(null);
  const loading = key !== null && result?.key !== key;
  const slots = !loading && result ? result.slots : [];

  useEffect(() => {
    if (!day || !key) return;
    const controller = new AbortController();
    api
      .availability({ serviceId, dentistId, date: day }, controller.signal)
      .then((found) => {
        // Con "cualquier dentista" puede repetirse la hora: se queda el primer dentista libre.
        const byTime = new Map<string, Slot>();
        for (const s of found) if (!byTime.has(s.time)) byTime.set(s.time, s);
        setResult({ key, slots: [...byTime.values()] });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({ key, slots: [], error: error instanceof BookingError ? error.key : "generic" });
      });
    return () => controller.abort();
  }, [api, key, day, serviceId, dentistId]);

  const error = !loading ? result?.error : undefined;

  return (
    <>
      <ChoiceGroup
        legend={t.dayLabel}
        name={names.day}
        scroll
        options={days.map((d) => ({ value: d, label: formatDay(d, localeTag) }))}
        value={day}
        onChange={(d) => {
          setDay(d);
          onChange(null);
        }}
      />
      {day && (
        <div aria-live="polite" aria-busy={loading}>
          {loading && <p className="text-sm text-ink-muted">{t.loadingSlots}</p>}
          {error && (
            <p role="alert" className="text-sm font-medium text-negative">
              {t.errors[error]}
            </p>
          )}
          {!loading && !error && slots.length === 0 && <p className="text-sm text-ink-muted">{t.noSlots}</p>}
          {slots.length > 0 && (
            <ChoiceGroup
              legend={t.slotLabel}
              name={names.slot}
              options={slots.map((s) => ({ value: slotKey(s), label: formatTime(s.date, s.time, localeTag) }))}
              value={value ? slotKey(value) : null}
              onChange={(k) => onChange(slots.find((s) => slotKey(s) === k) ?? null)}
            />
          )}
        </div>
      )}
    </>
  );
}
