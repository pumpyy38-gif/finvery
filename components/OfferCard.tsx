"use client";

import Link from "next/link";
import { Star, Columns3, Check, ArrowRight } from "lucide-react";
import type { Offer } from "@/lib/types";
import {
  approvalLabel,
  getMetrics,
  number,
  overpayment,
  percent,
  pskText,
  rub,
  totalReturn,
  reviewsWord,
} from "@/lib/format";
import { useCompare } from "@/lib/use-compare";
import { track } from "@/lib/track";

type Props = {
  offer: Offer;
  amount: number;
  term: number;
  isFirstLoan?: boolean;
  compact?: boolean;
};

const TONE: Record<string, string> = {
  high: "bg-success-soft text-success",
  medium: "bg-warn-soft text-warn",
  low: "bg-page text-muted",
};

export function OfferCard({ offer, amount, term, isFirstLoan = false, compact = false }: Props) {
  const compare = useCompare();
  const metrics = getMetrics(offer);
  const over = offer.type === "mfo" ? overpayment(offer, amount, term, isFirstLoan) : 0;
  const total = offer.type === "mfo" ? totalReturn(offer, amount, term, isFirstLoan) : 0;
  const loanAmount = offer.type === "mfo" ? Math.min(Math.max(amount, offer.amountMin), offer.amountMax) : 0;
  const selected = compare.has(offer.id);

  return (
    <article
      className={`card group relative flex flex-col p-4 transition-shadow duration-200 hover:shadow-[0_16px_40px_-16px_rgba(12,18,32,0.18)] sm:p-5 ${
        selected ? "ring-2 ring-accent/40" : ""
      }`}
      aria-label={offer.name}
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-line bg-white"
          aria-hidden="true"
        >
          {offer.logoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={offer.logoUrl} alt="" className="h-full w-full object-contain p-[3px]" loading="lazy" />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center text-[15px] font-extrabold text-white"
              style={{ backgroundColor: offer.logoColor }}
            >
              {offer.logoText}
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[17px] font-bold leading-tight text-ink">{offer.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
            {offer.rating !== null ? (
              <span className="inline-flex items-center gap-1">
                <Star size={13} className="fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
                <span className="num font-semibold text-ink">{offer.rating.toFixed(1)}</span>
                <span>· {reviewsWord(offer.reviewsCount)}</span>
              </span>
            ) : (
              <span>Нет оценок</span>
            )}
            <span className={`badge ${TONE[offer.approvalLevel]}`}>{approvalLabel(offer.approvalLevel)}</span>
          </div>
        </div>
        {offer.firstLoanFree && (
          <span className="badge hidden shrink-0 bg-accent-soft text-accent sm:inline-flex">
            <Check size={12} aria-hidden="true" /> 0% на первый займ
          </span>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-line py-3">
        {metrics.map((m) => (
          <div key={m.label} className="min-w-0">
            <dd className="num whitespace-nowrap font-display text-[17px] font-extrabold leading-none tracking-tight text-ink sm:text-[21px]">
              {m.value}
            </dd>
            <dt className="mt-1.5 text-[11px] leading-tight text-muted sm:text-[12px]">{m.label}</dt>
          </div>
        ))}
      </dl>

      {offer.type === "mfo" ? (
        <div className="mt-3 rounded-[12px] bg-page px-3 py-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-[12px] text-muted">
              Переплата за {term} дн.{offer.firstLoanFree && isFirstLoan ? " (первый займ)" : ""}
            </span>
            <span className="num text-[16px] font-bold text-ink">
              {over === 0 ? "0 ₽" : rub(over)}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-[12px] text-muted">Вы вернёте</span>
            <span className="num text-[15px] font-semibold text-ink">{rub(total)}</span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-muted">
            Расчёт для {rub(loanAmount)} на {term} дн.· {pskText(offer)} ПСК
          </p>
        </div>
      ) : (
        <div className="mt-3 rounded-[12px] bg-page px-3 py-2.5">
          <p className="text-[13px] font-semibold text-ink">{offer.highlights[0]}</p>
          <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-muted">{offer.tagline}</p>
        </div>
      )}

      <p className="mt-3 text-[13px] leading-snug text-muted">
        {offer.requirements.ageMin}+, паспорт РФ
        {offer.requirements.docs.some((d) => d.includes("карта")) ? ", карта на ваше имя" : ""}
        {offer.type === "mfo" ? `, ${offer.requirements.creditHistory.toLowerCase()}` : ""}
      </p>

      <div className="mt-4 flex items-stretch gap-2">
        <a
          href={`/go/${offer.id}`}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          onClick={() => track("offer_click", { id: offer.id, place: "card", amount: loanAmount || 0, term })}
          className="btn btn-primary flex-1 px-3 text-[15px]"
        >
          {offer.type === "mfo" ? "Получить деньги" : offer.type === "service" ? "Перейти" : "Оформить карту"}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
        <Link
          href={`/offer/${offer.slug}`}
          className="btn btn-secondary btn-sm hidden px-4 sm:inline-flex"
          onClick={() => track("offer_details", { id: offer.id })}
        >
          Подробнее
        </Link>
        <button
          type="button"
          onClick={() => {
            compare.toggle(offer.id);
            track("compare_toggle", { id: offer.id });
          }}
          aria-pressed={selected}
          aria-label={selected ? `Убрать ${offer.name} из сравнения` : `Сравнить ${offer.name}`}
          title={selected ? "Убрать из сравнения" : "Добавить к сравнению"}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border transition-colors ${
            selected ? "border-accent bg-accent-soft text-accent" : "border-line text-muted hover:border-[#c9cfe0] hover:text-ink"
          }`}
        >
          <Columns3 size={18} aria-hidden="true" />
        </button>
      </div>

      <Link
        href={`/offer/${offer.slug}`}
        className="mt-2 text-center text-[13px] font-medium text-accent sm:hidden"
      >
        Подробнее об условиях
      </Link>

      <p className="mt-3 text-[12px] leading-snug text-[#5B6478]">
        Реклама. {offer.legalName}
        {offer.inn ? `, ИНН ${offer.inn}` : ""}
        {offer.regNumber ? `, реестр Банка России ${offer.regNumber}` : ", реестр ЦБ — на сайте кредитора"}.
        Решение принимает кредитор, одобрение не гарантировано.
      </p>

      {!compact && (
        <span className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      )}

      <span className="sr-only">
        Ставка {percent(offer.rateDayCalc)} в день. {number(offer.amountMax)} рублей максимум.
      </span>
    </article>
  );
}
