"use client";

import Link from "next/link";
import { Star, Columns3, Check, ArrowRight } from "lucide-react";
import type { Offer } from "@/lib/types";
import {
  getMetrics,
  number,
  overpayment,
  percent,
  pskText,
  rub,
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
  /** Золотая метка «Автоматическое одобрение» для топ-3 */
  featured?: boolean;
};

function pluralDays(n: number) {
  const m = n % 10;
  const h = n % 100;
  if (m === 1 && h !== 11) return "день";
  if (m >= 2 && m <= 4 && (h < 12 || h > 14)) return "дня";
  return "дней";
}

export function OfferCard({ offer, amount, term, isFirstLoan = false, compact = false, featured = false }: Props) {
  const compare = useCompare();
  const metrics = getMetrics(offer);
  const over = offer.type === "mfo" ? overpayment(offer, amount, term, isFirstLoan) : 0;
  const selected = compare.has(offer.id);
  const erid = /[?&]erid=([^&]+)/.exec(offer.offerUrl)?.[1] ?? "";
  const ctaLabel =
    offer.type === "mfo"
      ? "Получить деньги"
      : offer.type === "job"
        ? "Откликнуться"
        : offer.type === "loan"
          ? "Оформить кредит"
          : offer.type === "service"
            ? "Перейти на сайт"
            : "Оформить карту";

  const rows =
    offer.type === "mfo"
      ? [
          { k: "Сумма", v: `до ${rub(offer.amountMax)}` },
          { k: "Срок", v: `${offer.termMin}–${offer.termMax} дн.` },
          { k: "Ставка", v: `${percent(offer.rateDayMin)}–${percent(offer.rateDayMax)} в день` },
          { k: "ПСК", v: pskText(offer) },
        ]
      : offer.type === "job"
        ? [
            { k: "Должность", v: offer.jobMeta?.position ?? "—" },
            { k: "Доход", v: offer.jobMeta?.income ?? "по договорённости" },
            { k: "График", v: offer.jobMeta?.schedule ?? "гибкий" },
            { k: "Возраст", v: `${offer.requirements.ageMin}+` },
          ]
        : metrics.map((m) => ({ k: m.label, v: m.value }));

  return (
    <article
      className={`card group relative flex min-w-0 flex-col p-4 transition-shadow duration-200 hover:shadow-[0_16px_40px_-16px_rgba(12,18,32,0.18)] ${
        featured ? "mt-2 border-[#E8C97A]/70 pt-7 shadow-[0_10px_30px_-18px_rgba(180,140,30,0.55)]" : ""
      } ${selected ? "ring-2 ring-accent/40" : ""}`}
      aria-label={offer.name}
    >
      {featured && (
        <span className="gold-badge absolute inset-x-3 -top-3 z-10 flex h-6 items-center justify-center rounded-full text-[10px] font-extrabold uppercase tracking-[0.06em]">
          Автоматическое одобрение
        </span>
      )}
      <div className="flex items-center gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-line bg-white"
          aria-hidden="true"
        >
          {offer.logoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={offer.logoUrl} alt="" className="h-full w-full object-contain p-1" loading="lazy" />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center text-[14px] font-extrabold text-white"
              style={{ backgroundColor: offer.logoColor }}
            >
              {offer.logoText}
            </span>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[16px] font-bold leading-tight text-ink">{offer.name}</h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] text-muted">
            {offer.type === "job" ? (
              <span>Вакансия · оформление онлайн</span>
            ) : offer.rating !== null ? (
              <>
                <Star size={12} className="fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
                <span className="num font-semibold text-ink">{offer.rating.toFixed(1)}</span>
                <span className="truncate">· {reviewsWord(offer.reviewsCount)}</span>
              </>
            ) : (
              <span>Без оценки</span>
            )}
            {offer.approvalLevel === "high" && offer.type !== "job" && (
              <span className="ml-1 inline-flex items-center gap-1 whitespace-nowrap text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
                часто одобряют
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            compare.toggle(offer.id);
            track("compare_toggle", { id: offer.id });
          }}
          aria-pressed={selected}
          aria-label={selected ? `Убрать ${offer.name} из сравнения` : `Сравнить ${offer.name}`}
          title={selected ? "Убрать из сравнения" : "Добавить к сравнению"}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
            selected
              ? "border-accent bg-accent-soft text-accent"
              : "border-transparent text-[#b6bdcc] hover:border-line hover:text-ink"
          }`}
        >
          <Columns3 size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2.5 flex h-6 items-center">
        {offer.firstLoanFree && offer.type === "mfo" && (
          <p className="inline-flex w-fit items-center gap-1 rounded-[8px] bg-success-soft px-2 py-1 text-[12px] font-semibold text-success">
            <Check size={12} aria-hidden="true" /> 0% на первый займ
          </p>
        )}
      </div>

      <dl className="mt-2.5">
        {rows.map((r) => (
          <div key={r.k} className="flex items-baseline justify-between gap-3 border-b border-line/70 py-[7px]">
            <dt className="min-w-0 text-[13px] leading-snug text-muted">{r.k}</dt>
            <dd className="num shrink-0 whitespace-nowrap text-[14px] font-semibold text-ink">{r.v}</dd>
          </div>
        ))}
        {offer.type === "loan" && (
          <div className="flex items-baseline justify-between gap-3 border-b border-line/70 py-[7px]">
            <dt className="min-w-0 text-[13px] leading-snug text-muted">ПСК</dt>
            <dd className="shrink-0 whitespace-nowrap text-[14px] font-semibold text-ink">на сайте банка</dd>
          </div>
        )}
        {offer.type === "mfo" && (
          <div className="flex items-baseline justify-between gap-3 py-[7px]">
            <dt className="min-w-0 text-[13px] leading-snug text-muted">
              Переплата за {term} {pluralDays(term)}
              {offer.firstLoanFree && isFirstLoan ? ", первый займ" : ""}
            </dt>
            <dd className={`num shrink-0 whitespace-nowrap text-[18px] font-extrabold ${over === 0 ? "text-success" : "text-ink"}`}>
              {over === 0 ? "0 ₽" : rub(over)}
            </dd>
          </div>
        )}
      </dl>

      <a
        href={`/go/${offer.id}`}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        onClick={() => track("offer_click", { id: offer.id, place: "card", amount: offer.amountMax || 0, term })}
        className="btn btn-cta mt-auto w-full text-[15px]"
      >
        {ctaLabel}
        <ArrowRight size={16} aria-hidden="true" />
      </a>

      <Link
        href={`/offer/${offer.slug}`}
        onClick={() => track("offer_details", { id: offer.id })}
        className="mt-2 inline-flex items-center justify-center gap-1 text-[12px] font-medium text-muted transition-colors hover:text-ink"
      >
        Подробнее об условиях
      </Link>

      <p className="mt-2.5 text-[12px] leading-snug text-[#5B6478]">
        {offer.type === "job" ? (
          <>Реклама. Партнёрская вакансия{offer.legalName ? ` · ${offer.legalName}` : ""}. Условия и решение о трудоустройстве — у работодателя.</>
        ) : (
          <>
            Реклама. {offer.legalName}
            {offer.inn ? `, ИНН ${offer.inn}` : ""}
            {offer.regNumber ? `, ${offer.regNumber}` : ""}. Решение принимает кредитор, одобрение не
            гарантировано.
            {erid ? ` erid: ${erid}.` : ""}
          </>
        )}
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
