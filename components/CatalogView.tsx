"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X, RotateCcw, SearchX, ChevronDown, ArrowUpDown } from "lucide-react";
import { OfferCard } from "./OfferCard";
import type { GettingMethod } from "@/lib/types";
import {
  ACTIVE_FILTER_TAGS,
  countByTag,
  DEFAULT_FILTERS,
  filterOffers,
  type CatalogFilters,
} from "@/lib/filter";
import { orderFeatured } from "@/lib/featured";
import { dedupeOffers } from "@/lib/dedupe";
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

const selectClass =
  "mt-1.5 h-11 w-full appearance-none rounded-[12px] border border-line bg-white px-3 text-[14px] font-medium text-ink outline-none transition-colors focus:border-accent";

/** Сколько карточек показываем сразу: остальное — по кнопке. Держит LCP и вес DOM. */
const PAGE_SIZE = 24;

export function CatalogView({ initial, title }: Props) {
  const offers = useOffers();
  const init = initial ?? {};
  const offersCount = offers.filter((o) => o.type === "mfo").length;
  const [filters, setFilters] = useState<CatalogFilters>(() => ({
    ...DEFAULT_FILTERS,
    ...init,
    tags: init.tags ?? [],
  }));
  const [panelOpen, setPanelOpen] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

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

  // блокируем прокрутку страницы, пока открыта шторка фильтров
  useEffect(() => {
    if (!panelOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [panelOpen]);

  const results = useMemo(() => {
    const filtered = dedupeOffers(filterOffers(offers, filters));
    return filters.sort === "approval" ? orderFeatured(filtered) : filtered;
  }, [offers, filters]);

  // смена фильтров возвращает к первой порции карточек
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [filters]);

  const shown = results.slice(0, visible);
  const restCount = Math.max(results.length - visible, 0);

  const isDirty =
    filters.tags.length > 0 ||
    filters.method !== "any" ||
    filters.credit !== "any" ||
    filters.onlyRegistry ||
    filters.sort !== "approval" ||
    filters.amount !== DEFAULT_FILTERS.amount ||
    filters.term !== DEFAULT_FILTERS.term;

  const activeCount =
    filters.tags.length +
    (filters.method !== "any" ? 1 : 0) +
    (filters.credit !== "any" ? 1 : 0) +
    (filters.onlyRegistry ? 1 : 0) +
    (filters.amount !== DEFAULT_FILTERS.amount ? 1 : 0) +
    (filters.term !== DEFAULT_FILTERS.term ? 1 : 0);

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

  const filterBody = (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-bold">Параметры займа</h2>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent hover:underline disabled:opacity-40"
          disabled={!isDirty}
        >
          <RotateCcw size={12} aria-hidden="true" />
          Сбросить
        </button>
      </div>

      <div className="mt-4 rounded-[14px] bg-page px-3 py-3">
        <div className="flex items-baseline justify-between">
          <label htmlFor="f-amount" className="text-[13px] font-medium text-ink">
            Сумма
          </label>
          <output htmlFor="f-amount" className="num text-[15px] font-extrabold text-ink">
            {filters.amount > 0 ? `${number(filters.amount)} ₽` : "Любая"}
          </output>
        </div>
        <input
          id="f-amount"
          type="range"
          min={1000}
          max={100000}
          step={1000}
          value={filters.amount || 1000}
          onChange={(e) => update({ amount: Number(e.target.value) })}
          className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
          style={{
            background: `linear-gradient(to right, #4F46E5 ${
              filters.amount > 0 ? ((filters.amount - 1000) / 99000) * 100 : 0
            }%, #E7EAF2 ${filters.amount > 0 ? ((filters.amount - 1000) / 99000) * 100 : 0}%)`,
          }}
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>1 000 ₽</span>
          <span>100 000 ₽</span>
        </div>
      </div>

      <div className="mt-3 rounded-[14px] bg-page px-3 py-3">
        <div className="flex items-baseline justify-between">
          <label htmlFor="f-term" className="text-[13px] font-medium text-ink">
            Срок
          </label>
          <output htmlFor="f-term" className="num text-[15px] font-extrabold text-ink">
            {filters.term > 0 ? `${filters.term} дн.` : "Любой"}
          </output>
        </div>
        <input
          id="f-term"
          type="range"
          min={5}
          max={365}
          step={1}
          value={filters.term || 5}
          onChange={(e) => update({ term: Number(e.target.value) })}
          className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
          style={{
            background: `linear-gradient(to right, #4F46E5 ${
              filters.term > 0 ? ((filters.term - 5) / 360) * 100 : 0
            }%, #E7EAF2 ${filters.term > 0 ? ((filters.term - 5) / 360) * 100 : 0}%)`,
          }}
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>5 дней</span>
          <span>365 дней</span>
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="f-method" className="text-[12px] font-semibold uppercase tracking-wide text-muted">
          Как получить
        </label>
        <select
          id="f-method"
          value={filters.method}
          onChange={(e) => update({ method: e.target.value as GettingMethod | "any" })}
          className={selectClass}
        >
          {METHOD_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="f-age" className="text-[12px] font-semibold uppercase tracking-wide text-muted">
            Возраст
          </label>
          <select
            id="f-age"
            value={filters.age}
            onChange={(e) => update({ age: Number(e.target.value) })}
            className={selectClass}
          >
            {[21, 25, 30, 35, 45, 55, 65].map((age) => (
              <option key={age} value={age}>
                {age} лет
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-credit" className="text-[12px] font-semibold uppercase tracking-wide text-muted">
            История
          </label>
          <select
            id="f-credit"
            value={filters.credit}
            onChange={(e) => update({ credit: e.target.value as CatalogFilters["credit"] })}
            className={selectClass}
          >
            {CREDIT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center justify-between gap-2 rounded-[12px] border border-line px-3 py-2.5 text-[13px] font-medium text-ink">
        Только реестр ЦБ
        <input
          type="checkbox"
          checked={filters.onlyRegistry}
          onChange={(e) => update({ onlyRegistry: e.target.checked })}
          className="h-[18px] w-[18px] cursor-pointer rounded accent-accent"
        />
      </label>

      <p className="mt-3 border-t border-line pt-3 text-[11px] leading-snug text-muted">
        В базе {offersCount}{" "}
        {offersCount % 10 === 1 && offersCount % 100 !== 11
          ? "компания"
          : [2, 3, 4].includes(offersCount % 10) && ![12, 13, 14].includes(offersCount % 100)
            ? "компании"
            : "компаний"}{" "}
        — все в реестре Банка России. Решение принимает кредитор.
      </p>
    </>
  );

  return (
    <div className="relative">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[288px_1fr] lg:gap-6">
        <aside className="hidden lg:block">
          <div className="sticky top-[84px] rounded-[20px] border border-line bg-white p-4 shadow-[0_1px_2px_rgba(12,18,32,0.04)]">
            {filterBody}
          </div>
        </aside>

        <div className="min-w-0">
          {/* мобильная панель управления */}
          <div className="mb-3 flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              aria-expanded={panelOpen}
              className="btn btn-secondary h-11 flex-1 justify-between px-3 text-[14px]"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal size={16} aria-hidden="true" />
                Фильтры
                {activeCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
                    {activeCount}
                  </span>
                )}
              </span>
              <ChevronDown size={16} aria-hidden="true" className="text-muted" />
            </button>
            <label className="relative flex h-11 w-11 items-center justify-center rounded-[12px] border border-line bg-white text-ink">
              <ArrowUpDown size={16} aria-hidden="true" />
              <span className="sr-only">Сортировка: {sortLabel}</span>
              <select
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value as SortValue })}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label={`Сортировка: ${sortLabel}`}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* быстрые фильтры */}
          <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
            {ACTIVE_FILTER_TAGS.map((item) => {
              const active = filters.tags.includes(item.tag);
              const count = countByTag(offers, item.tag);
              return (
                <button
                  key={item.tag}
                  type="button"
                  className="chip shrink-0"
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

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] text-muted sm:text-[14px]" aria-live="polite">
              Найдено <span className="num font-bold text-ink">{number(results.length)}</span> из{" "}
              <span className="num">{offersCount}</span> предложений
            </p>
            <div className="flex items-center gap-2">
              {isDirty && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex h-9 items-center gap-1 rounded-[10px] px-2 text-[12px] font-semibold text-accent hover:bg-accent-soft"
                >
                  <X size={13} aria-hidden="true" />
                  Сбросить
                </button>
              )}
              <div className="hidden lg:block">
                <label htmlFor="sort-desktop" className="sr-only">
                  Сортировка
                </label>
                <select
                  id="sort-desktop"
                  value={filters.sort}
                  onChange={(e) => update({ sort: e.target.value as SortValue })}
                  className="h-9 rounded-[10px] border border-line bg-white px-2.5 text-[13px] font-medium text-ink"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {results.length > 0 ? (
            <>
              <div className="mt-4 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {shown.map((offer) => (
                  <OfferCard
                    key={offer.id}
                    offer={offer}
                    amount={filters.amount}
                    term={filters.term}
                    isFirstLoan
                  />
                ))}
              </div>
              {restCount > 0 && (
                <div className="mt-5 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    className="btn btn-secondary w-full sm:w-auto"
                  >
                    Показать ещё {Math.min(restCount, PAGE_SIZE)} из {restCount}
                  </button>
                  <span className="text-[12px] text-muted">
                    Показано {shown.length} из {results.length}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="card mt-4 flex flex-col items-center p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-page text-muted">
                <SearchX size={22} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-[19px] font-bold">Под такие параметры ничего не нашлось</h2>
              <p className="mt-2 max-w-[420px] text-[14px] leading-relaxed text-muted">
                Попробуйте ослабить фильтры: уменьшить сумму, увеличить срок или убрать требование к
                кредитной истории.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={reset} className="btn btn-primary btn-sm">
                  Сбросить фильтры
                </button>
                <button
                  type="button"
                  onClick={() => update({ term: Math.min((filters.term || 30) + 30, 365) })}
                  className="btn btn-secondary btn-sm"
                >
                  Увеличить срок
                </button>
              </div>
            </div>
          )}

          <p className="mt-4 text-[12px] leading-relaxed text-muted">
            {title ? `${title}: ` : ""}цены и условия указаны по данным кредиторов. Переплата рассчитана
            для выбранной суммы и срока по ставке из договора. Решение принимает кредитор, одобрение не
            гарантировано.
          </p>
        </div>
      </div>

      {/* шторка фильтров на мобильном */}
      {panelOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Фильтры">
          <button
            type="button"
            aria-label="Закрыть фильтры"
            onClick={() => setPanelOpen(false)}
            className="absolute inset-0 bg-[#0C1220]/45 backdrop-blur-[2px]"
          />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[90vh] flex-col rounded-t-[24px] bg-white shadow-[0_-20px_50px_-20px_rgba(12,18,32,0.4)]">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="text-[16px] font-bold">Фильтры</h2>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Закрыть"
                className="flex h-9 w-9 items-center justify-center rounded-[10px] text-muted hover:bg-page hover:text-ink"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{filterBody}</div>
            <div className="border-t border-line p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                className="btn btn-cta h-12 w-full text-[15px]"
              >
                Показать {number(results.length)} предложений
              </button>
            </div>
          </div>
        </div>
      )}

      <CompareBar />
    </div>
  );
}
