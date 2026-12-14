"use client";

import { useMemo, useState, type FormEvent } from "react";
import { BookingError, bookingApi, type Appointment, type ErrorKey, type Slot } from "./api";
import { formatWhen } from "./dates";
import { ChoiceGroup, SlotPicker } from "./SlotPicker";
import { Turnstile } from "./Turnstile";
import type { BookingProps } from "./types";

const ANY = "any";
const field = "mt-1 w-full rounded-xl border border-line bg-card px-4 py-3 text-ink-strong focus:border-brand focus:outline-none";
export const submitClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";

const fill = (template: string, vars: Record<string, string>) => template.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

/** Nombre del dentista de una cita (o "cualquiera" si el backend no lo asignó). */
export const dentistName = (props: BookingProps, id?: string | null) =>
  props.dentists.find((d) => d.id === id)?.name ?? props.t.anyDentist;

/**
 * Isla de reserva: servicio → dentista → día → hueco → datos → Turnstile → confirmar.
 * Único JS de la página `/agendar/`; la home no lo carga.
 */
export function BookingWidget(props: BookingProps) {
  const { t, localeTag } = props;
  const api = useMemo(() => bookingApi(props.apiUrl), [props.apiUrl]);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [dentist, setDentist] = useState<string>(ANY);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ErrorKey | "verifying" | null>(null);
  const [done, setDone] = useState<{ appointment: Appointment; manageHref: string } | null>(null);

  const dentistId = dentist === ANY ? null : dentist;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!serviceId || !slot) return;
    if (!token) return setError("verifying");
    const form = new FormData(event.currentTarget);
    setSending(true);
    setError(null);
    try {
      const res = await api.book({
        patient_name: String(form.get("name")).trim(),
        phone: String(form.get("phone")),
        service_id: serviceId,
        dentist_id: slot.dentist_id ?? dentistId,
        date: slot.date,
        time: slot.time,
        turnstile_token: token,
      });
      const q = new URLSearchParams({ id: res.appointment.id, token: res.manage_token });
      setDone({ appointment: res.appointment, manageHref: `${props.managePath}?${q}` });
    } catch (e) {
      setError(e instanceof BookingError ? e.key : "generic");
      if (e instanceof BookingError && e.key === "slotTaken") setSlot(null);
      // El token de Turnstile es de un solo uso: pedir uno nuevo.
      setTurnstileKey((k) => k + 1);
    } finally {
      setSending(false);
    }
  }

  if (done) {
    const { appointment: a } = done;
    return (
      <div role="status" className="rounded-card border border-positive bg-card p-6 sm:p-8">
        <h2 className="font-display text-heading font-bold text-ink-strong">{t.confirmedTitle}</h2>
        <p className="mt-3 text-lead">
          {fill(t.confirmedText, {
            service: props.services.find((s) => s.id === a.service_id)?.name ?? "",
            when: formatWhen(a.date, a.time, localeTag),
            dentist: dentistName(props, a.dentist_id),
          })}
        </p>
        <p className="mt-6 text-sm text-ink-muted">{t.manageHint}</p>
        <a href={done.manageHref} className="mt-2 inline-block font-semibold text-brand-hover underline underline-offset-4">
          {t.manageLink}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      <ChoiceGroup
        legend={t.serviceLabel}
        name="service"
        options={props.services.map((s) => ({ value: s.id, label: s.name }))}
        value={serviceId}
        onChange={(id) => {
          setServiceId(id);
          setSlot(null);
        }}
      />
      {serviceId && (
        <ChoiceGroup
          legend={t.dentistLabel}
          name="dentist"
          options={[{ value: ANY, label: t.anyDentist }, ...props.dentists.map((d) => ({ value: d.id, label: d.name }))]}
          value={dentist}
          onChange={(id) => {
            setDentist(id);
            setSlot(null);
          }}
        />
      )}
      {serviceId && (
        <SlotPicker
          props={props}
          serviceId={serviceId}
          dentistId={dentistId}
          value={slot}
          onChange={setSlot}
          names={{ day: "day", slot: "slot" }}
        />
      )}
      {slot && (
        <fieldset className="space-y-4">
          <legend className="font-display text-lg font-bold text-ink-strong">{t.contactLabel}</legend>
          <label className="block text-sm font-medium">
            {t.nameLabel}
            <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
          </label>
          <label className="block text-sm font-medium">
            {t.phoneLabel}
            <input
              name="phone"
              type="tel"
              required
              inputMode="tel"
              autoComplete="tel"
              pattern="[\d\s\(\)\+\-]{10,20}"
              aria-describedby="phone-hint"
              className={field}
            />
            <span id="phone-hint" className="mt-1 block text-xs text-ink-muted">
              {t.phoneHint}
            </span>
          </label>
          <Turnstile key={turnstileKey} siteKey={props.turnstileSiteKey} lang={props.lang} onToken={setToken} onError={() => setError("verification")} />
          <p className="text-xs text-ink-muted">{t.privacyNote}</p>
          <button type="submit" disabled={sending} className={submitClass}>
            {sending ? t.submitting : t.submit}
          </button>
        </fieldset>
      )}
      <p aria-live="assertive" className="text-sm font-medium text-negative empty:hidden">
        {error && (error === "verifying" ? t.verifying : t.errors[error])}
      </p>
    </form>
  );
}
