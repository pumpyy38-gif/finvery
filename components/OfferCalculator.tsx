"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Offer } from "@/lib/types";
import { number, overpayment, percent, pskText, rub, totalReturn } from "@/lib/format";
import { track, trackClick } from "@/lib/track";

export function OfferCalculator({ offer }: { offer: Offer }) {
  const isMfo = offer.type === "mfo";
  const [amount, setAmount] = useState(Math.min(Math.max(15000, offer.amountMin), offer.amountMax || 15000));
  const [term, setTerm] = useState(isMfo ? Math.min(Math.max(21, offer.termMin), offer.termMax) : 30);
  const [firstLoan, setFirstLoan] = useState(offer.firstLoanFree);

  const over = overpayment(offer, amount, term, firstLoan);
  const total = totalReturn(offer, amount, term, firstLoan);
  const rate = offer.type === "credit" ? (offer.pskMin + offer.pskMax) / 2 : offer.rateDayCalc;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-bold">Расчёт для ваших параметров</h2>
        <span className="badge bg-accent-soft text-accent">Предварительно</span>
      </div>

      {isMfo ? (
        <>
          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <label htmlFor="offer-amount" className="text-[13px] font-medium text-ink">
                Сумма
              </label>
              <output htmlFor="offer-amount" className="num text-[18px] font-bold text-ink">
                {number(amount)} ₽
              </output>
            </div>
            <input
              id="offer-amount"
              type="range"
              min={offer.amountMin}
              max={offer.amountMax}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
            />
            <div className="mt-1 flex justify-between text-[11px] text-muted">
              <span>{number(offer.amountMin)} ₽</span>
              <span>{number(offer.amountMax)} ₽</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <label htmlFor="offer-term" className="text-[13px] font-medium text-ink">
                Срок, дней
              </label>
              <output htmlFor="offer-term" className="num text-[18px] font-bold text-ink">
                {term}
              </output>
            </div>
            <input
              id="offer-term"
              type="range"
              min={offer.termMin}
              max={offer.termMax}
              step={1}
              value={term}
              onChange={(e) => setTerm(Number(e.target.value))}
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
            />
            <div className="mt-1 flex justify-between text-[11px] text-muted">
              <span>{offer.termMin} дн.</span>
              <span>{offer.termMax} дн.</span>
            </div>
          </div>

          {offer.firstLoanFree && (
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-[13px] text-ink">
              <input
                type="checkbox"
                checked={firstLoan}
                onChange={(e) => setFirstLoan(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded accent-accent"
              />
              Это мой первый займ — ставка 0%
            </label>
          )}
        </>
      ) : (
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          {offer.type === "credit"
            ? `Льготный период: ${offer.cardTerms?.grace ?? "55 дней"}. Ставка в грейс — 0% на покупки, после — ${offer.cardTerms?.rateText ?? pskText(offer)}. Снятие наличных в льготный период не входит.`
            : `Обслуживание: ${offer.cardTerms?.service ?? "0 ₽"}. Кэшбэк: ${offer.cardTerms?.cashback ?? "до 5%"}. Условия могут меняться — проверьте тарифы на сайте банка.`}
        </p>
      )}

      <div className="mt-4 rounded-[14px] bg-page p-4" aria-live="polite">
        <div className="flex items-baseline justify-between">
          <span className="text-[13px] text-muted">Переплата</span>
          <span className="num text-[22px] font-extrabold text-ink">
            {isMfo ? (over === 0 ? "0 ₽" : rub(over)) : "—"}
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline justify-between">
          <span className="text-[13px] text-muted">{isMfo ? "Вы вернёте" : "Стоимость"}</span>
          <span className="num text-[16px] font-bold text-ink">
            {isMfo ? rub(total) : offer.cardTerms?.service ?? "0 ₽"}
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline justify-between">
          <span className="text-[13px] text-muted">{offer.type === "credit" ? "Ставка после грейса" : "Ставка в день"}</span>
          <span className="num text-[13px] font-semibold text-ink">
            {isMfo ? `${percent(offer.firstLoanFree && firstLoan ? 0 : offer.rateDayCalc)}` : offer.cardTerms?.rateText ?? pskText(offer)}
          </span>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-muted">
          ПСК {pskText(offer)}. Расчёт носит информационный характер и не является офертой.
        </p>
      </div>

      <a
        href={offer.offerUrl || `/go/${offer.id}`}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        onClick={() => {
          trackClick(offer.id);
          track("offer_click", { id: offer.id, place: "offer_page", amount, term });
        }}
        className="btn btn-primary mt-4 w-full"
      >
        {offer.type === "mfo" ? "Получить деньги" : offer.type === "service" ? "Перейти на сервис" : "Оформить карту"}
        <ArrowRight size={18} aria-hidden="true" />
      </a>
      <p className="mt-2 text-center text-[11px] leading-snug text-muted">
        Реклама. Решение принимает кредитор, одобрение не гарантировано
      </p>
    </div>
  );
}
