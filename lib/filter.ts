import type { GettingMethod, Offer } from "./types";
import { overpayment, type SortValue } from "./format";

export type CatalogFilters = {
  amount: number;
  term: number;
  method: GettingMethod | "any";
  age: number;
  credit: "any" | "good" | "bad";
  tags: string[];
  onlyRegistry: boolean;
  sort: SortValue;
};

export const DEFAULT_FILTERS: CatalogFilters = {
  /** 0 = любая сумма */
  amount: 0,
  /** 0 = любой срок */
  term: 0,
  method: "any",
  age: 30,
  credit: "any",
  tags: [],
  onlyRegistry: false,
  sort: "approval",
};

export const APPROVAL_RANK: Record<Offer["approvalLevel"], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function matchesAmountTerm(offer: Offer, amount: number, term: number): boolean {
  if (offer.type !== "mfo") return true;
  const amountOk = amount <= 0 || (amount >= offer.amountMin && amount <= offer.amountMax);
  const termOk = term <= 0 || (term >= offer.termMin && term <= offer.termMax);
  return amountOk && termOk;
}

/** Значения для расчёта переплаты, когда фильтры стоят на «любая». */
export const DEFAULT_CALC = { amount: 15000, term: 21 };

export function matchesMethod(offer: Offer, method: GettingMethod | "any"): boolean {
  if (method === "any") return true;
  return offer.gettingMethods.includes(method);
}

export function countQuickMatches(
  list: Offer[],
  amount: number,
  term: number,
  method: GettingMethod | "any",
  firstLoan: boolean,
): number {
  return list.filter((offer) => {
    if (offer.type !== "mfo") return false;
    if (!matchesAmountTerm(offer, amount, term)) return false;
    if (!matchesMethod(offer, method)) return false;
    if (firstLoan && !offer.firstLoanFree) return false;
    return true;
  }).length;
}

export function filterOffers(list: Offer[], filters: CatalogFilters): Offer[] {
  const result = list.filter((offer) => {
    if (offer.type !== "mfo") return false;

    if (filters.onlyRegistry && !offer.regNumber.startsWith("№")) return false;
    if (!matchesAmountTerm(offer, filters.amount, filters.term)) return false;
    if (!matchesMethod(offer, filters.method)) return false;
    if (filters.age < offer.requirements.ageMin || filters.age > offer.requirements.ageMax) return false;

    if (filters.credit === "bad" && !offer.tags.includes("plohaya-ki")) return false;

    for (const tag of filters.tags) {
      if (!offerHasTag(offer, tag)) return false;
    }

    return true;
  });

  return sortOffers(
    result,
    filters.sort,
    filters.amount || DEFAULT_CALC.amount,
    filters.term || DEFAULT_CALC.term,
  );
}

export function sortOffers(list: Offer[], sort: SortValue, amount: number, term: number): Offer[] {
  const copy = [...list];
  switch (sort) {
    case "approval":
      copy.sort(
        (a, b) =>
          APPROVAL_RANK[a.approvalLevel] - APPROVAL_RANK[b.approvalLevel] ||
          (b.epc ?? 0) - (a.epc ?? 0) ||
          (b.rating ?? 0) - (a.rating ?? 0),
      );
      break;
    case "overpay":
      copy.sort(
        (a, b) =>
          overpayment(a, amount, term, true) - overpayment(b, amount, term, true) ||
          (b.rating ?? 0) - (a.rating ?? 0),
      );
      break;
    case "rate":
      copy.sort((a, b) => a.rateDayCalc - b.rateDayCalc || (b.rating ?? 0) - (a.rating ?? 0));
      break;
    case "rating":
      copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      break;
  }
  return copy;
}

export function offerHasTag(offer: Offer, tag: string): boolean {
  if (offer.tags.includes(tag)) return true;
  if (tag === "na-kartu") return offer.gettingMethods.includes("card");
  if (tag === "sbp") return offer.gettingMethods.includes("sbp");
  return false;
}

export function countByTag(list: Offer[], tag: string): number {
  return list.filter((o) => o.type === "mfo" && offerHasTag(o, tag)).length;
}

export const ACTIVE_FILTER_TAGS = [
  { tag: "bez-procentov", label: "Без процентов" },
  { tag: "pervyj-zajm", label: "Первый займ" },
  { tag: "po-pasportu", label: "По паспорту" },
  { tag: "na-kartu", label: "На карту" },
  { tag: "sbp", label: "По СБП" },
  { tag: "plohaya-ki", label: "С плохой КИ" },
  { tag: "srochno", label: "Срочно" },
  { tag: "vysokoe-odobrenie", label: "Часто одобряют" },
];
