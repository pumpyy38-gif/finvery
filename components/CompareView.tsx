"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Plus, X, Star } from "lucide-react";
import { useOffers } from "@/components/OffersProvider";
import type { Offer } from "@/lib/types";
import { approvalLabel, methodLabel, overpayment, percent, pskText, rub, totalReturn } from "@/lib/format";
import { COMPARE_MAX, readCompare, writeCompare, toggleCompare } from "@/lib/compare";
import { trackClick } from "@/lib/track";

const AMOUNT = 15000;
const TERM = 21;

type Row = {
  label: string;
  value: (offer: Offer) => string;
  numeric?: (offer: Offer) => number;
  best?: "min" | "max";
  strong?: boolean;
};

const ROWS: Row[] = [
  {
    label: "Сумма",
    value: (o) => (o.type === "mfo" ? `до ${rub(o.amountMax)}` : o.type === "service" ? "—" : `до ${rub(o.amountMax)}`),
    numeric: (o) => o.amountMax,
    best: "max",
  },
  {
    label: "Срок",
    value: (o) => (o.type === "mfo" ? `${o.termMin}–${o.termMax} дн.` : o.cardTerms?.grace ?? "бессрочно"),
    numeric: (o) => o.termMax,
    best: "max",
  },
  {
    label: "Ставка в день",
    value: (o) => (o.type === "mfo" ? `${percent(o.rateDayMin)}–${percent(o.rateDayMax)}` : "—"),
    numeric: (o) => o.rateDayCalc,
    best: "min",
    strong: true,
  },
  {
    label: "ПСК",
    value: (o) => pskText(o),
    numeric: (o) => o.pskMax,
    best: "min",
  },
  {
    label: `Переплата за ${TERM} дн.`,
    value: (o) => (o.type === "mfo" ? (overpayment(o, AMOUNT, TERM, true) === 0 ? "0 ₽" : rub(overpayment(o, AMOUNT, TERM, true))) : "—"),
    numeric: (o) => (o.type === "mfo" ? overpayment(o, AMOUNT, TERM, true) : Number.POSITIVE_INFINITY),
    best: "min",
    strong: true,
  },
  {
    label: "К возврату",
    value: (o) => (o.type === "mfo" ? rub(totalReturn(o, AMOUNT, TERM, true)) : "—"),
    numeric: (o) => (o.type === "mfo" ? totalReturn(o, AMOUNT, TERM, true) : Number.POSITIVE_INFINITY),
    best: "min",
  },
  {
    label: "Получение",
    value: (o) => o.gettingMethods.map(methodLabel).join(", "),
  },
  {
    label: "Требования",
    value: (o) => `${o.requirements.ageMin}+, паспорт РФ${o.requirements.docs.some((d) => d.includes("карта")) ? ", карта на ваше имя" : ""}`,
  },
  {
    label: "Одобрение",
    value: (o) => approvalLabel(o.approvalLevel),
    numeric: (o) => (o.approvalLevel === "high" ? 2 : o.approvalLevel === "medium" ? 1 : 0),
    best: "max",
  },
  {
    label: "Рейтинг",
    value: (o) => (o.rating !== null ? `${o.rating.toFixed(1)} · ${o.reviewsCount}` : "—"),
    numeric: (o) => o.rating ?? 0,
    best: "max",
  },
];

export function CompareView() {
  const offers = useOffers();
  const params = useSearchParams();
  const [ids, setIds] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const fromUrl = (params.get("ids") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (fromUrl.length > 0) {
      setIds(writeCompare(fromUrl.slice(0, COMPARE_MAX)));
    } else {
      setIds(readCompare());
    }
  }, [params]);

  const selected = useMemo(
    () => ids.map((id) => offers.find((o) => o.id === id)).filter((o): o is Offer => Boolean(o)),
    [ids],
  );

  const available = offers.filter((o) => !ids.includes(o.id));

  function remove(id: string) {
    setIds(toggleCompare(id));
  }

  function add(id: string) {
    setIds(toggleCompare(id));
    setPickerOpen(false);
  }

  return (
    <div>
      {selected.length === 0 ? (
        <div className="card p-6 text-center">
          <h2 className="text-[20px] font-bold">Пока ничего не выбрано</h2>
          <p className="mx-auto mt-2 max-w-[460px] text-[14px] leading-relaxed text-muted">
            Добавьте до трёх предложений кнопкой со стрелками на карточке — или выберите из списка
            ниже. Сравнение сохраняется в браузере.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href="/zajmy" className="btn btn-primary btn-sm">
              Перейти к займам
            </Link>
            <button type="button" onClick={() => setPickerOpen(true)} className="btn btn-secondary btn-sm">
              <Plus size={15} aria-hidden="true" />
              Добавить предложение
            </button>
          </div>
        </div>
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
          <table className="w-full min-w-[640px] border-separate border-spacing-0 text-[14px]">
            <caption className="sr-only">Сравнение выбранных предложений</caption>
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-10 w-[150px] bg-page p-2 text-left align-bottom text-[12px] font-medium text-muted">
                  Параметр
                </th>
                {selected.map((offer) => (
                  <th key={offer.id} scope="col" className="min-w-[190px] p-2 text-left align-bottom">
                    <div className="rounded-[16px] border border-line bg-white p-3">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[12px] font-bold text-white"
                          style={{ backgroundColor: offer.logoColor }}
                        >
                          {offer.logoText}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(offer.id)}
                          aria-label={`Убрать ${offer.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-page hover:text-ink"
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-2 text-[15px] font-bold leading-tight text-ink">{offer.name}</p>
                      <Link href={`/offer/${offer.slug}`} className="mt-1 inline-block text-[12px] font-medium text-accent hover:underline">
                        Условия
                      </Link>
                    </div>
                  </th>
                ))}
                {selected.length < COMPARE_MAX && (
                  <th scope="col" className="min-w-[150px] p-2 align-bottom">
                    <button
                      type="button"
                      onClick={() => setPickerOpen((v) => !v)}
                      className="flex h-full min-h-[120px] w-full flex-col items-center justify-center gap-1 rounded-[16px] border border-dashed border-[#C9CFE0] bg-white/60 p-3 text-[13px] font-semibold text-muted hover:border-accent hover:text-accent"
                    >
                      <Plus size={18} aria-hidden="true" />
                      Добавить
                    </button>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => {
                const values = row.numeric ? selected.map(row.numeric) : [];
                const bestValue = row.best
                  ? row.best === "min"
                    ? Math.min(...values)
                    : Math.max(...values)
                  : null;

                return (
                  <tr key={row.label}>
                    <th
                      scope="row"
                      className={`sticky left-0 z-10 bg-page px-2 py-3 text-left text-[12px] font-medium text-muted ${
                        row.strong ? "text-ink" : ""
                      }`}
                    >
                      {row.label}
                    </th>
                    {selected.map((offer, index) => {
                      const isBest =
                        bestValue !== null &&
                        row.numeric &&
                        row.numeric(offer) === bestValue &&
                        selected.length > 1 &&
                        Number.isFinite(bestValue);
                      return (
                        <td key={offer.id} className="border-b border-line px-2 py-3 align-top">
                          <span
                            className={`inline-flex rounded-[8px] px-1.5 py-0.5 ${
                              isBest ? "bg-success-soft font-semibold text-success" : "text-ink"
                            } ${row.strong ? "num font-semibold" : ""}`}
                          >
                            {row.value(offer)}
                          </span>
                          {isBest && <span className="ml-1 text-[10px] font-semibold uppercase text-success">лучше</span>}
                        </td>
                      );
                    })}
                    {selected.length < COMPARE_MAX && <td className="border-b border-line" />}
                  </tr>
                );
              })}
              <tr>
                <th scope="row" className="sticky left-0 z-10 bg-page px-2 py-3" />
                {selected.map((offer) => (
                  <td key={offer.id} className="px-2 py-3">
                    <a
                      href={offer.offerUrl || `/go/${offer.id}`}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      onClick={() => trackClick(offer.id)}
                      className="btn btn-primary btn-sm w-full"
                    >
                      {offer.type === "mfo" ? "Получить" : "Оформить"}
                      <ArrowRight size={14} aria-hidden="true" />
                    </a>
                    <p className="mt-2 text-[10px] leading-snug text-muted">
                      Реклама. Решение принимает кредитор
                    </p>
                  </td>
                ))}
                {selected.length < COMPARE_MAX && <td />}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {pickerOpen && (
        <div className="mt-4 card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold">Добавить к сравнению</h2>
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="text-[12px] font-semibold text-muted hover:text-ink"
            >
              Закрыть
            </button>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {available.map((offer) => (
              <li key={offer.id}>
                <button
                  type="button"
                  onClick={() => add(offer.id)}
                  className="flex w-full items-center gap-3 rounded-[12px] border border-line p-2.5 text-left hover:border-accent"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[11px] font-bold text-white"
                    style={{ backgroundColor: offer.logoColor }}
                  >
                    {offer.logoText}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-ink">{offer.name}</span>
                    <span className="block text-[11px] text-muted">
                      {offer.type === "mfo" ? `до ${rub(offer.amountMax)} · ${percent(offer.rateDayCalc)} в день` : offer.tagline}
                    </span>
                  </span>
                  <Plus size={16} className="shrink-0 text-accent" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 flex items-start gap-1.5 text-[12px] leading-relaxed text-muted">
        <Star size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
        Переплата рассчитана для {rub(AMOUNT)} на {TERM} дней по ставке из договора с учётом
        льготного первого займа. Лучший показатель в строке подсвечен зелёным. Решение принимает
        кредитор, одобрение не гарантировано.
      </p>
    </div>
  );
}
