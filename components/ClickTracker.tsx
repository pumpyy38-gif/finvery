"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/**
 * Один обработчик на весь сайт вместо onClick в каждой карточке:
 * считает переходы в офферы и открытия страниц условий.
 */
export function ClickTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const link = target?.closest?.("a") as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute("href") ?? "";

      const go = href.match(/^\/go\/([^/?#]+)/);
      if (go) {
        track("offer_click", { id: go[1], place: location.pathname });
        return;
      }

      const details = href.match(/^\/offer\/([^/?#]+)/);
      if (details) {
        track("offer_details", { slug: details[1] });
      }
    }

    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
