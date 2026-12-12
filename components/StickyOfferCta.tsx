"use client";

import { useEffect, useState } from "react";

type Props = {
  id: string;
  name: string;
  amountLabel: string;
};

/** Липкая кнопка на странице оффера: видна на мобиле после прокрутки первого экрана. */
export function StickyOfferCta({ id, name, amountLabel }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    function onScroll() {
      setShow(window.scrollY > 520);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-[68px] z-40 border-t border-line bg-white/97 px-4 py-2.5 backdrop-blur-md transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "translate-y-[140%]"
      }`}
      aria-hidden={!show}
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-semibold text-ink">{name}</p>
          <p className="truncate text-[11px] text-muted">до {amountLabel}</p>
        </div>
        <a
          href={`/go/${id}`}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          className="btn btn-primary btn-sm shrink-0 whitespace-nowrap"
        >
          Получить деньги
        </a>
      </div>
    </div>
  );
}
