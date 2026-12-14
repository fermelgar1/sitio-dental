"use client";

import { useEffect } from "react";

/** Versión fijada: una nueva versión del widget no entra a producción sin revisarla (el clic en su shadow root depende de su markup). */
const SCRIPT_SRC = "https://unpkg.com/@elevenlabs/convai-widget-embed@0.33.1";
const TAG = "elevenlabs-convai";
/** Primera interacción real del usuario: hasta entonces no se descarga nada (Lighthouse no interactúa). */
const FIRST_INTERACTION = ["pointerdown", "keydown", "touchstart", "scroll"] as const;

/**
 * Recepcionista virtual (widget oficial de ElevenLabs), cargado de forma diferida:
 * se inserta `<elevenlabs-convai>` + su script en la primera interacción o al pulsar
 * cualquier `[data-voice-open]`. No renderiza nada en el servidor.
 *
 * Abrir/iniciar la llamada desde nuestros botones no tiene API documentada: se pulsa el
 * botón del propio widget dentro de su shadow root (mejor esfuerzo). Si su markup cambia,
 * el widget flotante sigue visible para que el usuario lo abra.
 */
export function VoiceWidget({ agentId }: { agentId: string }) {
  useEffect(() => {
    let loading: Promise<void> | null = null;

    const load = () =>
      (loading ??= new Promise<void>((resolve, reject) => {
        const widget = document.createElement(TAG);
        widget.setAttribute("agent-id", agentId);
        document.body.append(widget);
        const script = document.createElement("script");
        script.src = SCRIPT_SRC;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => {
          // Permitir reintentar en el siguiente clic (p. ej. red inestable).
          widget.remove();
          script.remove();
          loading = null;
          reject(new Error("No se pudo cargar el widget de ElevenLabs"));
        };
        document.body.append(script);
      }));

    const removeFirst = () => FIRST_INTERACTION.forEach((e) => window.removeEventListener(e, onFirst));
    function onFirst() {
      removeFirst();
      load().catch(() => {});
    }
    FIRST_INTERACTION.forEach((e) => window.addEventListener(e, onFirst, { passive: true }));

    const open = async () => {
      await load();
      await customElements.whenDefined(TAG);
      // El widget pinta su botón de forma asíncrona: reintentar ~3 s.
      for (let i = 0; i < 30; i++) {
        const button = document.querySelector(TAG)?.shadowRoot?.querySelector<HTMLButtonElement>("button:not([disabled])");
        if (button) return button.click();
        await new Promise((r) => setTimeout(r, 100));
      }
      throw new Error("El widget no expuso su botón");
    };

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest("[data-voice-open]")) return;
      event.preventDefault();
      open().catch(() => {
        // Sin widget (bloqueado/offline): llevar a la sección con la alternativa de WhatsApp.
        document.getElementById("recepcionista")?.scrollIntoView();
      });
    };
    document.addEventListener("click", onClick);

    return () => {
      removeFirst();
      document.removeEventListener("click", onClick);
    };
  }, [agentId]);

  return null;
}
