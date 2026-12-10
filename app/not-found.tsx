import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-fv py-16">
      <div className="mx-auto max-w-[560px] text-center">
        <p className="num font-display text-[64px] font-extrabold leading-none text-accent">404</p>
        <h1 className="mt-3 text-[26px] leading-tight sm:text-[30px]">Страница не найдена</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          Возможно, ссылка устарела или страница переехала. Начните с подбора — калькулятор покажет
          переплату и подходящие предложения.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn btn-primary btn-sm">
            На главную
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/zajmy" className="btn btn-secondary btn-sm">
            Все займы
          </Link>
          <Link href="/podbor" className="btn btn-ghost btn-sm">
            Проверить шансы
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[13px]">
          {[
            { href: "/zajmy/pervyj-zajm", label: "Первый займ под 0%" },
            { href: "/karty/debetovye", label: "Дебетовые карты" },
            { href: "/karty/kreditnye", label: "Кредитные карты" },
            { href: "/stati", label: "Статьи" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="link">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
