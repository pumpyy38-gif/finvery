"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ChevronRight, Youtube } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { href: "/zajmy", label: "Займы" },
  { href: "/kredity", label: "Кредиты" },
  { href: "/karty/debetovye", label: "Дебетовые карты" },
  { href: "/karty/kreditnye", label: "Кредитные карты" },
  { href: "/kreditnye-servisy", label: "Сервисы" },
  { href: "/rabota", label: "Работа" },
  { href: "/stati", label: "Статьи" },
];

const YOUTUBE_URL = "https://www.youtube.com/@FinVery";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 border-b border-line bg-white/92 backdrop-blur-md ${
        open ? "z-[70]" : "z-40"
      }`}
    >
      <div className="container-fv flex h-[68px] items-center justify-between gap-6">
        <Link href="/" aria-label="Finvery — на главную" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Основная навигация" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`relative flex h-10 items-center rounded-[10px] px-2.5 text-[14px] font-medium transition-colors ${
                      active ? "text-accent" : "text-ink hover:bg-page"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-accent" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Finvery на YouTube"
            title="Finvery на YouTube"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-page hover:text-[#FF0000]"
          >
            <Youtube size={20} aria-hidden="true" />
          </a>
          <Link href="/podbor" className="btn btn-secondary btn-sm hidden md:inline-flex">
            Проверить шансы
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-line text-ink xl:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-[68px] z-50 h-[calc(100dvh-68px)] overflow-y-auto bg-white pb-28 lg:hidden"
        >
          <nav aria-label="Мобильная навигация" className="container-fv py-4">
            <ul className="flex flex-col">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between border-b border-line py-4 text-[17px] font-semibold text-ink"
                  >
                    {item.label}
                    <ChevronRight size={18} className="text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/podbor" className="btn btn-primary mt-6 w-full">
              Проверить шансы
            </Link>
            <div className="mt-6 space-y-2 text-[14px] text-muted">
              <Link href="/sravnenie" className="block py-2">
                Сравнение предложений
              </Link>
              <Link href="/otzyvy" className="block py-2">
                Отзывы
              </Link>
              <Link href="/kak-my-sostavlyaem-rejting" className="block py-2">
                Как мы составляем рейтинг
              </Link>
              <Link href="/o-proekte" className="block py-2">
                О проекте
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
