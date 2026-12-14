import type { ReactNode } from "react";
import { voiceAgentEnabled, whatsappHref, type Locale } from "@/config/site.config";

/**
 * Botón "Hablar con la recepcionista" sin JS propio: es un enlace con `data-voice-open`
 * que `VoiceWidget` intercepta para cargar y abrir el widget de ElevenLabs.
 * Sin agente configurado (o sin JS) cae a la sección de la recepcionista / a WhatsApp.
 */
export function VoiceButton({ locale, className, children }: { locale: Locale; className: string; children: ReactNode }) {
  if (!voiceAgentEnabled) {
    return (
      <a href={whatsappHref(locale)} target="_blank" rel="noopener" className={className}>
        {children}
      </a>
    );
  }
  return (
    <a href="#recepcionista" data-voice-open="" className={className}>
      {children}
    </a>
  );
}
