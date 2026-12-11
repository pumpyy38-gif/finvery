"use client";

import { useEffect } from "react";

const KEY = "fv_chunk_reload";

/**
 * После выкладки у старых вкладок остаются ссылки на удалённые JS-чанки:
 * страница выглядит «мёртвой» — кнопки не нажимаются. Ловим такую ошибку
 * и один раз перезагружаем страницу с обходом кэша.
 */
export function ChunkErrorRecovery() {
  useEffect(() => {
    function recover(message: string) {
      if (!/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(message)) {
        return;
      }
      try {
        const last = Number(sessionStorage.getItem(KEY) ?? 0);
        if (Date.now() - last < 30000) return; // не зацикливаемся
        sessionStorage.setItem(KEY, String(Date.now()));
      } catch {
        /* приватный режим — просто перезагрузим */
      }
      window.location.reload();
    }

    function onError(event: ErrorEvent) {
      recover(String(event.message ?? "") + " " + String((event.error as Error | undefined)?.name ?? ""));
    }

    function onRejection(event: PromiseRejectionEvent) {
      const reason = event.reason as { name?: string; message?: string } | undefined;
      recover(`${reason?.name ?? ""} ${reason?.message ?? ""}`);
    }

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
