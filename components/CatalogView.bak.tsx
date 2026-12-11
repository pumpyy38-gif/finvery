"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X, RotateCcw, SearchX, ChevronDown } from "lucide-react";
import { OfferCard } from "./OfferCard";
import type { GettingMethod } from "@/lib/types";
import {
  ACTIVE_FILTER_TAGS,
  countByTag,
  DEFAULT_FILTERS,
  filterOffers,
  type CatalogFilters,
} from "@/lib/filter";
import { SORT_OPTIONS, number, type SortValue } from "@/lib/format";
import { useOffers } from "@/components/OffersProvider";
import { CompareBar } from "./CompareBar";
import { track } from "@/lib/track";

type Props = {
  initial?: Partial<CatalogFilters> & { isFirstLoan?: boolean };
  title?: string;
};

const CREDIT_OPTIONS = [
  { value: "any", label: "Любая" },
  { value: "good", label: "Хорошая" },
  { value: "bad", label: "С просрочками" },
] as const;

const METHOD_OPTIONS: { value: GettingMethod | "any"; label: string }[] = [
  { value: "any", label: "Любой способ" },
  { value: "card", label: "На карту" },
  { value: "sbp", label: "По СБП" },
  { value: "account", label: "На счёт" },
  { value: "cash", label: "Наличными" },
];

export function CatalogView({ initial, title }: Props) {
  const offers = useOffers();
  const init = initial ?? {};
  const offersCount = offers.filter((o) => o.type === "mfo").length;
  const [filters, setFilters] = useState<CatalogFilters>(() => ({
    ...DEFAULT_FILTERS,
    ...init,
    tags: init.tags ?? [],
  }));

  // параметры из адреса (?amount=15000&term=21&method=card) читаем после монтирования,
  // чтобы страница не зависела от Suspense и всегда рендерилась на сервере
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const amount = Number(sp.get("amount"));
    const term = Number(sp.get("term"));
    const method = sp.get("method");
    const nextMethod =
      method === "card" || method === "sbp" || method === "account" || method === "cash" ? method : null;
    if (!Number.isFinite(amount) && !Number.isFinite(term) && !nextMethod) return;
    setFilters((prev) => ({
      ...prev,
      amount: Number.isFinite(amount) && amount >= 1000 ? Math.min(amount, 100000) : prev.amount,
      term: Number.isFinite(term) && term >= 5 ? Math.min(term, 365) : prev.term,
      method: nextMethod ?? prev.method,
    }));
  }, []);
  const [panelOpen, setPanelOpen] = useState(false);

  const results = useMemo(() => filterOffers(offers, filters), [offers, filters]);
  const isDirty =
    filters.tags.length > 0 ||
    filters.method !== "any" ||
    filters.credit !== "any" ||
    filters.onlyRegistry ||
    filters.sort !== "approval" ||
    filters.amount !== DEFAULT_FILTERS.amount ||
    filters.term !== DEFAULT_FILTERS.term;

  function update(patch: Partial<CatalogFilters>) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function toggleTag(tag: string) {
    setFilters((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
    track("filter_tag", { tag });
  }

  function reset() {
    setFilters({ ...DEFAULT_FILTERS, tags: [] });
    track("filter_reset", {});
  }

  const sortLabel = SORT_OPTIONS.find((o) => o.value === filters.sort)?.label;

  return (
    <div className="relative">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr] lg:gap-6">
        <div>
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            aria-expanded={panelOpen}
            className="btn btn-secondary btn-sm w-full justify-between lg:hidden"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal size={16} aria-hidden="true" />
              Фильтры
            </span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`transition-transform ${panelOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div
            className={`${panelOpen ? "block" : "hidden"} mt-3 lg:sticky lg:top-[84px] lg:mt-0 lg:block`}
          >
            <div className="card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold">Параметры</h2>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent hover:underline"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  Сбросить
                </button>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="f-amount" className="text-[13px] font-medium text-ink">
                    Сумма
                  </label>
                  <output htmlFor="f-amount" className="num text-[14px] font-bold text-ink">
                    {number(filters.amount)} ₽
                  </output>
                </div>
                <input
                  id="f-amount"
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={filters.amount}
                  onChange={(e) => update({ amount: Number(e.target.value) })}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
                  style={{
                    background: `linear-gradient(to right, #4F46E5 ${((filters.amount - 1000) / 99000) * 100}%, #E7EAF2 ${((filters.amount - 1000) / 99000) * 100}%)`,
                  }}
                />
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="f-term" className="text-[13px] font-medium text-ink">
                    Срок, дней
                  </label>
                  <output htmlFor="f-term" className="num text-[14px] font-bold text-ink">
                    {filters.term}
                  </output>
                </div>
                <input
                  id="f-term"
                  type="range"
                  min={5}
                  max={365}
                  step={1}
                  value={filters.term}
                  onChange={(e) => update({ term: Number(e.target.value) })}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
                />
              </div>

              <div className="mt-4">
                <label htmlFor="f-method" className="text-[13px] font-medium text-ink">
                  Способ получения
                </label>
                <select
                  id="f-method"
                  value={filters.method}
                  onChange={(e) => update({ method: e.target.value as GettingMethod | "any" })}
                  className="mt-1.5 h-10 w-full rounded-[10px] border border-line bg-white px-2.5 text-[14px] text-ink"
                >
                  {METHOD_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4">
                <label htmlFor="f-age" className="text-[13px] font-medium text-ink">
                  Возраст
                </label>
                <select
                  id="f-age"
                  value={filters.age}
                  onChange={(e) => update({ age: Number(e.target.value) })}
                  className="mt-1.5 h-10 w-full rounded-[10px] border border-line bg-white px-2.5 text-[14px] text-ink"
                >
                  {[21, 25, 30, 35, 45, 55, 65].map((age) => (
                    <option key={age} value={age}>
                      {age} лет
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4">
                <label htmlFor="f-credit" className="text-[13px] font-medium text-ink">
                  Кредитная история
                </label>
                <select
                  id="f-credit"
                  value={filters.credit}
                  onChange={(e) => update({ credit: e.target.value as CatalogFilters["credit"] })}
                  className="mt-1.5 h-10 w-full rounded-[10px] border border-line bg-white px-2.5 text-[14px] text-ink"
                >
                  {CREDIT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-[13px] text-ink">
                <input
                  type="checkbox"
                  checked={filters.onlyRegistry}
                  onChange={(e) => update({ onlyRegistry: e.target.checked })}
                  className="h-4 w-4 cursor-pointer rounded accent-accent"
                />
                Только реестр ЦБ
              </label>

              <p className="mt-3 border-t border-line pt-3 text-[11px] leading-snug text-muted">
                Все {offersCount} компаний в базе имеют запись в реестре Банка России. Решение
                принимает кредитор.
              </p>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="scrollbar-none -mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 pb-1">
              {ACTIVE_FILTER_TAGS.map((item) => {
                const active = filters.tags.includes(item.tag);
                const count = countByTag(offers, item.tag);
                return (
                  <button
                    key={item.tag}
                    type="button"
                    className="chip"
                    data-active={active}
                    aria-pressed={active}
                    onClick={() => toggleTag(item.tag)}
                  >
                    {item.label}
                    <span className="chip-count num">{count}</span>
                  </button>
                );
              })}
            </div>
            <div className="relative ml-auto flex items-center gap-2">
              <label htmlFor="sort" className="sr-only">
                Сортировка
              </label>
              <select
                id="sort"
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value as SortValue })}
                className="h-10 rounded-[10px] border border-line bg-white px-2.5 text-[13px] font-medium text-ink"
                aria-label={`Сортировка: ${sortLabel}`}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14px] text-muted" aria-live="polite">
              Найдено <span className="num font-bold text-ink">{number(results.length)}</span> из{" "}
              <span className="num">{offersCount}</span> предложений
            </p>
            {isDirty && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent hover:underline"
              >
                <X size={13} aria-hidden="true" />
                Сбросить фильтры
              </button>
            )}
          </div>

          {filters.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {filters.tags.map((tag) => {
                const item = ACTIVE_FILTER_TAGS.find((t) => t.tag === tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className="badge h-7 bg-accent-soft pr-2 text-accent"
                  >
                    {item?.label ?? tag}
                    <X size={12} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}

          {results.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  amount={filters.amount}
                  term={filters.term}
                  isFirstLoan
                />
              ))}
            </div>
          ) : (
            <div className="card mt-4 flex flex-col items-center p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-page text-muted">
                <SearchX size={22} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-[19px] font-bold">Под такие параметры ничего не нашлось</h2>
              <p className="mt-2 max-w-[420px] text-[14px] leading-relaxed text-muted">
                Попробуйте ослабить фильтры: уменьшить сумму, увеличить срок или убрать
                требование к кредитной истории.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={reset} className="btn btn-primary btn-sm">
                  Сбросить фильтры
                </button>
                <button
                  type="button"
                  onClick={() => update({ term: Math.min(filters.term + 30, 365) })}
                  className="btn btn-secondary btn-sm"
                >
                  Увеличить срок
                </button>
              </div>
            </div>
          )}

          <p className="mt-4 text-[12px] leading-relaxed text-muted">
            {title ? `${title}: ` : ""}цены и условия указаны по данным кредиторов на 10.12.2026.
            Переплата рассчитана для выбранной суммы и срока по ставке из договора. Решение
            принимает кредитор, одобрение не гарантировано.
          </p>
        </div>
      </div>

      <CompareBar />
    </div>
  );
}
