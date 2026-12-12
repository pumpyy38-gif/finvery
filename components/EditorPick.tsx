import Link from "next/link";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import type { Offer } from "@/lib/types";
import { rub } from "@/lib/format";

type Props = {
  offer: Offer;
  reasons: string[];
  amount?: number;
  term?: number;
};

/**
 * Компактная полоса «Выбор редакции»: одна строка на десктопе,
 * без большой акцентной плашки — не разрывает каталог.
 */
export function EditorPick({ offer, reasons }: Props) {
  const erid = /[?&]erid=([^&]+)/.exec(offer.offerUrl)?.[1] ?? "";
  const facts = reasons.slice(0, 3).join(" · ");

  return (
    <section aria-labelledby="pick-title" className="mb-4 rounded-[16px] border border-line bg-white px-4 py-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-page text-[15px] font-extrabold text-accent">
            {offer.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={offer.logoUrl} alt="" className="h-full w-full object-contain p-1.5" />
            ) : (
              offer.logoText
            )}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.04em] text-accent">
                <Star size={10} className="fill-accent text-accent" aria-hidden="true" />
                <span id="pick-title">Выбор редакции</span>
              </span>
              <span className="truncate text-[15px] font-bold text-ink">{offer.name}</span>
              <span
                className="gold-pill inline-flex shrink-0 items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.03em]"
                title="По данным кредитора: заявки рассматриваются автоматически. Решение принимает кредитор, одобрение не гарантировано."
              >
                <Sparkles size={10} aria-hidden="true" />
                Автоматическое одобрение
              </span>
            </div>
            <p className="mt-1 truncate text-[12px] text-muted">{facts}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden text-right lg:block">
            <div className="text-[11px] leading-none text-muted">до</div>
            <div className="num mt-0.5 text-[14px] font-bold text-ink">{rub(offer.amountMax)}</div>
          </div>
          <a
            href={`/go/${offer.id}`}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-primary btn-sm inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap sm:flex-none"
          >
            Получить деньги
            <ArrowRight size={14} aria-hidden="true" />
          </a>
          <Link
            href={`/offer/${offer.slug}`}
            className="hidden whitespace-nowrap text-[12px] font-semibold text-accent hover:underline sm:block"
          >
            Условия
          </Link>
        </div>
      </div>

      <p className="mt-2.5 border-t border-line pt-2 text-[10.5px] leading-relaxed text-muted">
        Реклама. {offer.legalName}
        {offer.inn ? `, ИНН ${offer.inn}` : ""}. Решение принимает кредитор, одобрение не гарантировано.
        {erid ? ` erid: ${erid}` : ""}
      </p>
    </section>
  );
}
