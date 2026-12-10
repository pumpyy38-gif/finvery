"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, Landmark, Zap } from "lucide-react";
import { useOffers } from "@/components/OffersProvider";
import type { GettingMethod } from "@/lib/types";
import { countQuickMatches, matchesAmountTerm, matchesMethod } from "@/lib/filter";
import { number, overpayment, percent, pskText, rub, totalReturn } from "@/lib/format";
import { track } from "@/lib/track";

const METHODS: { value: GettingMethod; label: string; icon: typeof CreditCard }[] = [
  { value: "card", label: "На карту", icon: CreditCard },
  { value: "sbp", label: "По СБП", icon: Zap },
  { value: "account", label: "На счёт", icon: Landmark },
];

export function Calculator() {
  const offers = useOffers();
  const [amount, setAmount] = useState(15000);
  const [term, setTerm] = useState(21);
  const [method, setMethod] = useState<GettingMethod>("card");
  const [firstLoan, setFirstLoan] = useState(true);

  const matched = useMemo(
    () =>
      offers.filter(
        (offer) =>
          offer.type === "mfo" &&
          matchesAmountTerm(offer, amount, term) &&
          matchesMethod(offer, method),
      ),
    [offers, amount, term, method],
  );

  const count = countQuickMatches(offers, amount, term, method, false);
  const freeCount = matched.filter((o) => o.firstLoanFree).length;

  const best = useMemo(() => {
    if (matched.length === 0) return null;
    return [...matched].sort(
      (a, b) => overpayment(a, amount, term, firstLoan) - overpayment(b, amount, term, firstLoan),
    )[0];
  }, [matched, amount, term, firstLoan]);

  const bestOver = best ? overpayment(best, amount, term, firstLoan) : 0;
  const bestTotal = best ? totalReturn(best, amount, term, firstLoan) : amount;
  const bestRate = best && best.firstLoanFree && firstLoan ? 0 : best?.rateDayCalc ?? 0;

  const query = {
    amount: String(amount),
    term: String(term),
    method,
    ...(firstLoan ? { first: "1" } : {}),
  };

  return (
    <div className="rounded-[24px] bg-white p-4 shadow-[0_24px_60px_-30px_rgba(12,18,32,0.45)] ring-1 ring-black/[0.03] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-bold uppercase tracking-wide text-muted">Подбор за 60 секунд</p>
        <span className="badge bg-accent-soft text-accent">Данные на 10.12.2026</span>
      </div>

      <div className="mt-5">
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="calc-amount" className="text-[15px] font-semibold text-ink">
            Сколько нужно?
          </label>
          <output
            htmlFor="calc-amount"
            className="num font-display text-[26px] font-extrabold leading-none tracking-tight text-ink"
          >
            {number(amount)} <span className="text-[18px] text-muted">₽</span>
          </output>
        </div>
        <input
          id="calc-amount"
          type="range"
          min={1000}
          max={100000}
          step={1000}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E7EAF2] accent-accent"
          style={{
            background: `linear-gradient(to right, #4F46E5 ${((amount - 1000) / 99000) * 100}%, #E7EAF2 ${((amount - 1000) / 99000) * 100}%)`,
          }}
          aria-describedby="calc-amount-hint"
        />
        <div id="calc-amount-hint" className="mt-1.5 flex justify-between text-[12px] text-muted">
          <span>1 000 ₽</span>
          <span>100 000 ₽</span>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="calc-term" className="text-[15px] font-semibold text-ink">
            На какой срок?
          </label>
          <output
            htmlFor="calc-term"
            className="num font-display text-[22px] font-extrabold leading-none tracking-tight text-ink"
          >
            {term} <span className="text-[15px] text-muted">дн.</span>
          </output>
        </div>
        <input
          id="calc-term"
          type="range"
          min={7}
          max={30}
          step={1}
          value={term}
          onChange={(e) => setTerm(Number(e.target.value))}
          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full"
          style={{
            background: `linear-gradient(to right, #4F46E5 ${((term - 7) / 23) * 100}%, #E7EAF2 ${((term - 7) / 23) * 100}%)`,
          }}
        />
        <div className="mt-1.5 flex justify-between text-[12px] text-muted">
          <span>7 дней</span>
          <span>30 дней</span>
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className="text-[15px] font-semibold text-ink">Как получить деньги?</legend>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-[14px] bg-page p-1">
          {METHODS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setMethod(value)}
              aria-pressed={method === value}
              className={`flex h-11 items-center justify-center gap-1.5 rounded-[11px] text-[13px] font-semibold transition-colors ${
                method === value ? "bg-white text-accent shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{label.replace("На ", "").replace("По ", "")}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[14px] text-ink">
        <input
          type="checkbox"
          checked={firstLoan}
          onChange={(e) => setFirstLoan(e.target.checked)}
          className="h-[18px] w-[18px] cursor-pointer rounded-[5px] accent-accent"
        />
        Это мой первый займ в этой компании
      </label>

      <div className="mt-4 rounded-[16px] bg-accent-soft p-4" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-semibold text-accent">Переплата</span>
          <span className="num font-display text-[24px] font-extrabold leading-none text-ink">
            {bestOver === 0 ? "0 ₽" : `≈ ${rub(bestOver)}`}
          </span>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-3">
          <span className="text-[13px] text-muted">Вы вернёте</span>
          <span className="num text-[16px] font-bold text-ink">≈ {rub(bestTotal)}</span>
        </div>
        <p className="mt-2 text-[12px] leading-snug text-muted">
          {best ? (
            <>
              Лучшее предложение в подборке: {best.name}. Ставка {percent(bestRate)} в день, ПСК{" "}
              {pskText(best)}. Расчёт предварительный.
            </>
          ) : (
            <>Для этих параметров нет предложений — уменьшите сумму или увеличьте срок.</>
          )}
        </p>
      </div>

      <Link
        href={{ pathname: "/zajmy", query }}
        onClick={() => track("calc_submit", { amount, term, method, first: firstLoan, count })}
        className="btn btn-primary mt-4 w-full"
      >
        Показать {count} предложений
        <ArrowRight size={18} aria-hidden="true" />
      </Link>

      <p className="mt-2.5 text-center text-[12px] leading-snug text-muted">
        {firstLoan && freeCount > 0 ? `${freeCount} из них с 0% на первый займ · ` : ""}
        Решение принимает кредитор, одобрение не&nbsp;гарантировано
      </p>
    </div>
  );
}
