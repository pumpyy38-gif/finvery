type TrackPayload = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

/** Единая точка аналитики: подключается к dataLayer / партнёрской сети. */
export function track(event: string, payload: TrackPayload = {}) {
  if (typeof window === "undefined") return;
  const data = { event, ...payload, ts: Date.now() };
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(data);
  if (process.env.NODE_ENV !== "production") {
    console.info("[track]", data);
  }
}

/** Учёт клика по офферу без редиректа: ссылка ведёт сразу на сайт кредитора (с erid). */
export function trackClick(id: string) {
  if (typeof window === "undefined") return;
  try {
    const body = JSON.stringify({ id });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/click", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/click", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true });
    }
  } catch {
    /* статистика не должна мешать переходу */
  }
}
