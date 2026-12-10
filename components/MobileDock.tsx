"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Columns3, SlidersHorizontal, Wallet } from "lucide-react";
import { useCompare } from "@/lib/use-compare";

export function MobileDock() {
  const pathname = usePathname();
  const compare = useCompare();

  if (pathname.startsWith("/podbor") || pathname.startsWith("/sravnenie")) return null;

  return (
    <nav
      aria-label="Быстрые действия"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/97 backdrop-blur md:hidden"
    >
      <div className="grid h-16 grid-cols-3">
        <Link
          href="/zajmy"
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
            pathname.startsWith("/zajmy") ? "text-accent" : "text-muted"
          }`}
        >
          <Wallet size={20} aria-hidden="true" />
          Займы
        </Link>
        <Link
          href="/podbor"
          className="mx-2 my-2 flex items-center justify-center gap-2 rounded-[12px] bg-accent text-[14px] font-semibold text-white"
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          Подобрать
        </Link>
        <Link
          href="/sravnenie"
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
            pathname.startsWith("/sravnenie") ? "text-accent" : "text-muted"
          }`}
        >
          <span className="relative">
            <Columns3 size={20} aria-hidden="true" />
            {compare.ready && compare.ids.length > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                {compare.ids.length}
              </span>
            )}
          </span>
          Сравнить
        </Link>
      </div>
    </nav>
  );
}
