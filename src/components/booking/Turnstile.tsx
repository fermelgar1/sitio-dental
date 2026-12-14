"use client";

import { useEffect, useRef } from "react";

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile() {
  return (loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    const fail = () => {
      // Permitir reintentar al remontar (p. ej. red inestable).
      script.remove();
      loading = null;
      reject(new Error("turnstile"));
    };
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
    script.onerror = fail;
    document.head.append(script);
  }));
}

/**
 * Cloudflare Turnstile (anti-spam). El script se descarga solo cuando se monta.
 * Cada token sirve para un único POST: para pedir otro, remontar con un `key` nuevo.
 */
export function Turnstile({
  siteKey,
  lang,
  onToken,
  onError,
}: {
  siteKey: string;
  lang: string;
  onToken: (token: string | null) => void;
  /** No cargó o el reto falló (bloqueador, red): mostrar un error accionable. */
  onError: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onTokenRef = useRef(onToken);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onTokenRef.current = onToken;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    let id: string | null = null;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !ref.current) return;
        id = api.render(ref.current, {
          sitekey: siteKey,
          language: lang,
          callback: (token: string) => onTokenRef.current(token),
          "expired-callback": () => onTokenRef.current(null),
          "error-callback": () => {
            onTokenRef.current(null);
            onErrorRef.current();
          },
        });
      })
      .catch(() => {
        if (cancelled) return;
        onTokenRef.current(null);
        onErrorRef.current();
      });
    return () => {
      cancelled = true;
      onTokenRef.current(null);
      if (id) window.turnstile?.remove(id);
    };
  }, [siteKey, lang]);

  return <div ref={ref} className="min-h-16" />;
}
