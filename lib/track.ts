type TrackPayload = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    ym?: (id: number, action: string, ...args: unknown[]) => void;
  }
}

/** Номер счётчика Яндекс.Метрики (finvery.ru). */
export const YM_ID = 95006065;

/** Дублирует событие в Яндекс.Метрику как цель. */
function reachGoal(event: string, payload: TrackPayload) {
  try {
    window.ym?.(YM_ID, "reachGoal", event, payload);
  } catch {
    /* аналитика не должна ломать интерфейс */
  }
}

/** Единая точка аналитики: подключается к dataLayer / партнёрской сети. */
export function track(event: string, payload: TrackPayload = {}) {
  if (typeof window === "undefined") return;
  const data = { event, ...payload, ts: Date.now() };
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(data);
  reachGoal(event, payload);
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
  reachGoal("offer_click", { id });
}
