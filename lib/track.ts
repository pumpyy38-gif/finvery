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
