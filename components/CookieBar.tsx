"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

const KEY = "finvery:cookie-choice";

export function CookieBar() {
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function choose(value: "all" | "essential") {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      /* игнорируем */
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Использование cookie"
      className="fixed inset-x-0 bottom-[64px] z-50 border-t border-line bg-white/97 backdrop-blur md:bottom-0"
    >
      <div className="container-fv flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <Cookie size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <p className="text-[13px] leading-snug text-muted">
            Используем cookie, чтобы запоминать фильтры и считать статистику.{" "}
            <Link href="/cookies" className="link">
              Подробнее
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {details && (
            <button
              type="button"
              onClick={() => choose("essential")}
              className="h-10 rounded-[10px] px-3 text-[13px] font-semibold text-ink hover:bg-page"
            >
              Только необходимые
            </button>
          )}
          {!details && (
            <button
              type="button"
              onClick={() => setDetails(true)}
              className="h-10 rounded-[10px] px-3 text-[13px] font-semibold text-ink hover:bg-page"
            >
              Настроить
            </button>
          )}
          <button
            type="button"
            onClick={() => choose("all")}
            className="h-10 rounded-[10px] bg-accent px-4 text-[13px] font-semibold text-white hover:bg-[#4338ca]"
          >
            Принять
          </button>
        </div>
      </div>
    </div>
  );
}
