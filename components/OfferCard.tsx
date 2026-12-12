import Link from "next/link";
import { Star, Check, ArrowRight, Clock } from "lucide-react";
import type { Offer } from "@/lib/types";
import { CompareButton } from "./CompareButton";
import {
  getMetrics,
  number,
  overpayment,
  percent,
  pskText,
  rub,
  reviewsWord,
} from "@/lib/format";

type Props = {
  offer: Offer;
  amount: number;
  term: number;
  isFirstLoan?: boolean;
  compact?: boolean;
};

function pluralDays(n: number) {
  const m = n % 10;
  const h = n % 100;
  if (m === 1 && h !== 11) return "день";
  if (m >= 2 && m <= 4 && (h < 12 || h > 14)) return "дня";
  return "дней";
}

export function OfferCard({ offer, amount, term, isFirstLoan = false, compact = false }: Props) {
  const metrics = getMetrics(offer);
  // для расчёта переплаты нужны числа даже при фильтре «любая», а для подписи кнопки — только явный выбор
  const calcAmount = amount > 0 ? amount : 15000;
  const calcTerm = term > 0 ? term : 21;
  const over = offer.type === "mfo" ? overpayment(offer, calcAmount, calcTerm, isFirstLoan) : 0;
  const erid = /[?&]erid=([^&]+)/.exec(offer.offerUrl)?.[1] ?? "";
  const amountLabel = amount > 0 ? rub(amount) : "";
  const ctaLabel =
    offer.type === "mfo"
      ? amountLabel
        ? `Получить ${amountLabel}`
        : "Получить деньги"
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
          { k: "Ставка в день", v: `${percent(offer.rateDayMin)}–${percent(offer.rateDayMax)}` },
          { k: "ПСК годовых", v: pskText(offer).replace(" годовых", "") },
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
      className="card group relative flex h-full min-w-0 flex-col p-4 transition-shadow duration-200 hover:shadow-[0_16px_40px_-16px_rgba(12,18,32,0.18)]"
      aria-label={offer.name}
    >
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
          <div className="mt-0.5 flex min-h-[17px] flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] text-muted">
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
            {offer.decisionMinutes && offer.type === "mfo" ? (
              <span
                className="ml-1 inline-flex items-center gap-1 whitespace-nowrap text-muted"
                title="Время рассмотрения заявки по данным кредитора"
              >
                <Clock size={11} aria-hidden="true" />за {offer.decisionMinutes} мин
              </span>
            ) : null}
          </div>
        </div>

        <CompareButton id={offer.id} name={offer.name} />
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
            <dt className="min-w-0 whitespace-nowrap text-[13px] leading-snug text-muted">
              Переплата за {calcTerm} {pluralDays(calcTerm)}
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
        className="btn btn-primary mt-auto w-full text-[15px]"
      >
        {ctaLabel}
        <ArrowRight size={16} aria-hidden="true" />
      </a>

      <Link
        href={`/offer/${offer.slug}`}
        className="mt-2 inline-flex items-center justify-center gap-1 text-[12px] font-medium text-muted transition-colors hover:text-ink"
      >
        Подробнее об условиях
      </Link>

      <p className="mt-2.5 line-clamp-3 min-h-[42px] text-[11.5px] leading-snug text-[#5B6478]">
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
