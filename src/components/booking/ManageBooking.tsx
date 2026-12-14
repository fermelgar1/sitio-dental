"use client";

import { useEffect, useMemo, useState } from "react";
import { BookingError, bookingApi, type Appointment, type ErrorKey, type Slot } from "./api";
import { dentistName, submitClass } from "./BookingWidget";
import { formatWhen } from "./dates";
import { SlotPicker } from "./SlotPicker";
import { Turnstile } from "./Turnstile";
import type { BookingProps } from "./types";

type Mode = "view" | "cancel" | "reschedule";
const secondary =
  "inline-flex items-center justify-center rounded-full border border-line bg-card px-5 py-3 font-semibold text-ink-strong transition-colors hover:border-brand disabled:opacity-60";

/**
 * Gestión de una cita con el enlace `?id&token` (sin login): ver, cancelar o reagendar.
 * Los parámetros se leen en el cliente (la página es estática).
 */
export function ManageBooking(props: BookingProps) {
  const { t, localeTag } = props;
  const m = t.manage;
  const api = useMemo(() => bookingApi(props.apiUrl), [props.apiUrl]);
  const [link, setLink] = useState<{ id: string; token: string } | null | undefined>(undefined);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [mode, setMode] = useState<Mode>("view");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ErrorKey | "verifying" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("id");
    const tok = q.get("token");
    // Leer la URL solo existe en el cliente (export estático): se sincroniza una vez al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLink(id && tok ? { id, token: tok } : null);
    if (!id || !tok) return;
    api
      .get(id, tok)
      .then(setAppointment)
      .catch((e) => setError(e instanceof BookingError ? e.key : "generic"));
  }, [api]);

  async function run(action: "cancel" | "reschedule") {
    if (!link) return;
    if (!token) return setError("verifying");
    setSending(true);
    setError(null);
    try {
      const updated =
        action === "cancel"
          ? await api.cancel(link.id, { token: link.token, turnstile_token: token })
          : await api.reschedule(link.id, { token: link.token, date: slot!.date, time: slot!.time, dentist_id: slot!.dentist_id ?? appointment?.dentist_id ?? null, turnstile_token: token });
      setAppointment(updated);
      setNotice(action === "cancel" ? m.cancelled : m.rescheduled);
      setMode("view");
      setSlot(null);
    } catch (e) {
      setError(e instanceof BookingError ? e.key : "generic");
      if (e instanceof BookingError && e.key === "slotTaken") setSlot(null);
    } finally {
      setSending(false);
      setTurnstileKey((k) => k + 1);
    }
  }

  const status = (
    <p aria-live="polite" className="text-sm font-medium empty:hidden">
      {notice && <span className="text-positive">{notice}</span>}
      {error && <span className="text-negative">{error === "verifying" ? t.verifying : t.errors[error]}</span>}
    </p>
  );

  if (link === undefined) return <p className="text-ink-muted">{m.loading}</p>;
  if (link === null) return <p role="alert">{m.invalidLink}</p>;
  if (!appointment) return error ? status : <p className="text-ink-muted" aria-live="polite">{m.loading}</p>;

  const cancelled = appointment.status === "cancelled";
  const rows: [string, string][] = [
    [m.serviceLabel, props.services.find((s) => s.id === appointment.service_id)?.name ?? appointment.service_id],
    [m.whenLabel, formatWhen(appointment.date, appointment.time, localeTag)],
    [m.dentistLabel, dentistName(props, appointment.dentist_id)],
    [m.statusLabel, cancelled ? m.statusCancelled : m.statusBooked],
  ];

  return (
    <div className="space-y-6">
      <dl className="grid gap-4 rounded-card border border-line bg-card p-6 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-ink-muted">{label}</dt>
            <dd className="mt-1 font-semibold text-ink-strong">{value}</dd>
          </div>
        ))}
      </dl>
      {status}

      {!cancelled && mode === "view" && (
        <div className="flex flex-wrap gap-3">
          <button type="button" className={secondary} onClick={() => (setMode("reschedule"), setNotice(null), setError(null))}>
            {m.reschedule}
          </button>
          <button type="button" className={secondary} onClick={() => (setMode("cancel"), setNotice(null), setError(null))}>
            {m.cancel}
          </button>
        </div>
      )}

      {!cancelled && mode !== "view" && (
        <div className="space-y-6">
          {mode === "reschedule" && (
            <SlotPicker
              props={props}
              serviceId={appointment.service_id}
              dentistId={appointment.dentist_id ?? null}
              value={slot}
              onChange={setSlot}
              names={{ day: "new-day", slot: "new-slot" }}
            />
          )}
          {(mode === "cancel" || slot) && (
            <>
              <Turnstile key={turnstileKey} siteKey={props.turnstileSiteKey} lang={props.lang} onToken={setToken} onError={() => setError("verification")} />
              <div className="flex flex-wrap gap-3">
                <button type="button" disabled={sending} className={submitClass} onClick={() => run(mode)}>
                  {mode === "cancel" ? m.confirmCancel : m.rescheduleSubmit}
                </button>
                <button type="button" className={secondary} onClick={() => (setMode("view"), setSlot(null), setError(null))}>
                  {m.keep}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {cancelled && (
        <a href={props.bookPath} className="inline-block font-semibold text-brand-hover underline underline-offset-4">
          {m.bookAnother}
        </a>
      )}
    </div>
  );
}
