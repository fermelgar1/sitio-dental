/**
 * Cliente de la API pública de citas (`fermelgar1/elevenlabs-voice-agent`, router `/public/v1`).
 * Contrato acordado en elevenlabs-voice-agent#16 (mismos modelos que los tools del agente):
 *
 * - `GET  /availability?service_id&dentist_id?&from&to` → `{ ok, slots: Slot[] }`
 * - `POST /appointments` `{ patient_name, phone, service_id, dentist_id?, date, time, turnstile_token }`
 *   → `{ ok, appointment, manage_token }` (source=web)
 * - `GET  /appointments/{id}?token=` → `{ ok, appointment }`
 * - `POST /appointments/{id}/cancel` `{ token, turnstile_token }` → `{ ok, appointment }`
 * - `POST /appointments/{id}/reschedule` `{ token, date, time, dentist_id?, turnstile_token }` → `{ ok, appointment }`
 * - Error: `{ ok: false, error: { code, message, retryable } }`. Los mensajes del backend están
 *   pensados para la voz (en español); aquí se muestran textos propios según el estado HTTP.
 *
 * Fechas `YYYY-MM-DD` y horas `HH:MM` en hora local del consultorio.
 */

export interface Slot {
  date: string;
  time: string;
  /** Dentista asignado al hueco (si se pidió "cualquiera"). */
  dentist_id?: string | null;
}

export interface Appointment {
  id: string;
  service_id: string;
  dentist_id?: string | null;
  date: string;
  time: string;
  status: "booked" | "cancelled";
}

/** Clave del texto de error (`booking.errors`). */
export type ErrorKey = "generic" | "network" | "slotTaken" | "verification" | "rateLimited" | "notFound";

export class BookingError extends Error {
  constructor(readonly key: ErrorKey) {
    super(key);
  }
}

function errorKey(status: number): ErrorKey {
  if (status === 403) return "verification";
  if (status === 404) return "notFound";
  if (status === 409) return "slotTaken";
  if (status === 429) return "rateLimited";
  return "generic";
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      signal: init?.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(15_000)]) : AbortSignal.timeout(15_000),
    });
  } catch (error) {
    // Cancelada por quien llama (cambio de día): se propaga; el timeout cuenta como falla de red.
    if (init?.signal?.aborted) throw error;
    throw new BookingError("network");
  }
  const data = (await res.json().catch(() => null)) as ({ ok?: boolean } & T) | null;
  if (!res.ok || !data || data.ok === false) throw new BookingError(errorKey(res.status));
  return data;
}

const post = <T>(url: string, body: object) => request<T>(url, { method: "POST", body: JSON.stringify(body) });

export function bookingApi(base: string) {
  return {
    availability(params: { serviceId: string; dentistId: string | null; date: string }, signal?: AbortSignal) {
      const q = new URLSearchParams({ service_id: params.serviceId, from: params.date, to: params.date });
      if (params.dentistId) q.set("dentist_id", params.dentistId);
      return request<{ slots: Slot[] }>(`${base}/availability?${q}`, { signal }).then((r) => r.slots);
    },
    book(body: {
      patient_name: string;
      phone: string;
      service_id: string;
      dentist_id: string | null;
      date: string;
      time: string;
      turnstile_token: string;
    }) {
      return post<{ appointment: Appointment; manage_token: string }>(`${base}/appointments`, body);
    },
    get(id: string, token: string) {
      const q = new URLSearchParams({ token });
      return request<{ appointment: Appointment }>(`${base}/appointments/${encodeURIComponent(id)}?${q}`).then((r) => r.appointment);
    },
    cancel(id: string, body: { token: string; turnstile_token: string }) {
      return post<{ appointment: Appointment }>(`${base}/appointments/${encodeURIComponent(id)}/cancel`, body).then((r) => r.appointment);
    },
    reschedule(id: string, body: { token: string; date: string; time: string; dentist_id: string | null; turnstile_token: string }) {
      return post<{ appointment: Appointment }>(`${base}/appointments/${encodeURIComponent(id)}/reschedule`, body).then(
        (r) => r.appointment,
      );
    },
  };
}
