"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

const KEY = "finvery:cookie-choice";

export function CookieBar() {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  // чтобы плашка не перекрывала контент и кнопки карточек
  useEffect(() => {
    if (!visible) return;
    const apply = () => {
      const h = ref.current?.offsetHeight ?? 0;
      const dock = window.innerWidth < 768 ? 64 : 0;
      document.body.style.paddingBottom = `${h + dock}px`;
    };
    apply();
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      document.body.style.paddingBottom = "";
    };
  }, [visible]);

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
      ref={ref}
      role="region"
      aria-label="Использование cookie"
      className="fixed inset-x-0 bottom-[64px] z-50 border-t border-line bg-white/97 backdrop-blur md:bottom-0"
    >
      <div className="container-fv flex items-start gap-2 py-2.5 sm:items-center sm:gap-3">
        <Cookie size={16} className="mt-0.5 hidden shrink-0 text-accent sm:block" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-[12px] leading-snug text-muted sm:text-[13px]">
          Используем cookie, чтобы запоминать фильтры и считать статистику.{" "}
          <Link href="/cookies" className="link">
            Подробнее
          </Link>
        </p>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => choose("essential")}
            className="h-9 rounded-[10px] border border-line px-2.5 text-[12px] font-semibold text-ink hover:bg-page sm:px-3"
          >
            Только необходимые
          </button>
          <button
            type="button"
            onClick={() => choose("all")}
            className="h-9 rounded-[10px] bg-accent px-3 text-[12px] font-semibold text-white hover:bg-[#4338ca] sm:text-[13px]"
          >
            Принять
          </button>
          <button
            type="button"
            onClick={() => choose("essential")}
            aria-label="Закрыть уведомление о cookie"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] text-muted hover:bg-page hover:text-ink"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
