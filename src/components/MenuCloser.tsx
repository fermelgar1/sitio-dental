"use client";

import { useEffect } from "react";

/** Cierra el menú móvil (`<details data-menu>`) al elegir una sección: el panel no tapa el destino del ancla. */
export function MenuCloser() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest("a")) return;
      event.target.closest<HTMLDetailsElement>("details[data-menu]")?.removeAttribute("open");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
