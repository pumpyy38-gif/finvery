import type { Offer, OfferType, ApprovalLevel, GettingMethod } from "./types";

const rubFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 1,
});

export function rub(value: number): string {
  return `${rubFormatter.format(Math.round(value))} \u20BD`;
}

export function rubShort(value: number): string {
  if (value >= 1_000_000) return `${decimalFormatter.format(value / 1_000_000)} млн \u20BD`;
  if (value >= 1000) return `${rubFormatter.format(Math.round(value))} \u20BD`;
  return rub(value);
}

export function number(value: number): string {
  return rubFormatter.format(value);
}

export function percent(value: number): string {
  return `${decimalFormatter.format(value)}%`;
}

export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

export function days(n: number): string {
  return `${number(n)} ${plural(n, ["день", "дня", "дней"])}`;
}

export function offersWord(n: number): string {
  return `${number(n)} ${plural(n, ["предложение", "предложения", "предложений"])}`;
}

export function reviewsWord(n: number): string {
  return `${number(n)} ${plural(n, ["отзыв", "отзыва", "отзывов"])}`;
}

/** Демонстрационная переплата: проценты за срок пользования. */
export function overpayment(offer: Offer, amount: number, term: number, isFirstLoan: boolean): number {
  const principal = Math.min(Math.max(amount, offer.amountMin), offer.amountMax);

  if (offer.type === "mfo") {
    const rate = offer.firstLoanFree && isFirstLoan ? 0 : offer.rateDayCalc;
    return Math.round((principal * rate * term) / 100);
  }

  if (offer.type === "credit") {
    return Math.round((principal * ((offer.pskMin + offer.pskMax) / 2) * term) / 100 / 365);
  }

  return 0;
}

export function totalReturn(offer: Offer, amount: number, term: number, isFirstLoan: boolean): number {
  const principal = Math.min(Math.max(amount, offer.amountMin), offer.amountMax);
  return principal + overpayment(offer, amount, term, isFirstLoan);
}

export function effectiveDailyRate(offer: Offer, isFirstLoan: boolean): number {
  if (offer.type !== "mfo") return 0;
  return offer.firstLoanFree && isFirstLoan ? 0 : offer.rateDayCalc;
}

export function approvalLabel(level: ApprovalLevel): string {
  return level === "high" ? "Часто одобряют" : level === "medium" ? "Средние шансы" : "Строгие требования";
}

export function approvalTone(level: ApprovalLevel): "success" | "warn" | "muted" {
  return level === "high" ? "success" : level === "medium" ? "warn" : "muted";
}

export function methodLabel(method: GettingMethod): string {
  switch (method) {
    case "card":
      return "На карту";
    case "sbp":
      return "По СБП";
    case "account":
      return "На счёт";
    case "cash":
      return "Наличными";
  }
}

export function typeLabel(type: OfferType): string {
  switch (type) {
    case "mfo":
      return "Микрозаём";
    case "debit":
      return "Дебетовая карта";
    case "credit":
      return "Кредитная карта";
    case "loan":
      return "Кредит наличными";
    case "service":
      return "Сервис";
    case "job":
      return "Вакансия";
  }
}

export type Metric = { label: string; value: string };

/** Три ключевые метрики карточки — крупные цифры. */
export function getMetrics(offer: Offer): [Metric, Metric, Metric] {
  if (offer.type === "mfo") {
    return [
      { label: "Сумма до", value: `${rubShort(offer.amountMax)}` },
      { label: "Срок", value: `${offer.termMin}\u2013${offer.termMax} дн.` },
      { label: "Ставка в день", value: offer.firstLoanFree ? "от 0%" : `от ${percent(offer.rateDayMin)}` },
    ];
  }

  if (offer.type === "debit") {
    return [
      { label: "Кэшбэк", value: offer.cardTerms?.cashback ?? "до 5%" },
      { label: "Обслуживание", value: offer.cardTerms?.service ?? "0 \u20BD" },
      { label: "Выпуск", value: "0 \u20BD" },
    ];
  }

  if (offer.type === "credit") {
    return [
      { label: "Лимит до", value: `${rubShort(offer.amountMax)}` },
      { label: "Льготный период", value: offer.cardTerms?.grace ?? "до 120 дней" },
      { label: "Ставка", value: offer.cardTerms?.rateText ?? `от ${percent(offer.pskMin)}` },
    ];
  }

  if (offer.type === "loan") {
    const months = offer.loanMeta?.termMonthsMax ?? Math.round(offer.termMax / 30);
    return [
      { label: "Сумма до", value: `${rubShort(offer.amountMax)}` },
      { label: "Срок", value: months ? `до ${months} мес.` : "—" },
      {
        label: "Ставка",
        value: offer.loanMeta?.rateAnnual ? `от ${percent(offer.loanMeta.rateAnnual)} годовых` : "по расчёту банка",
      },
    ];
  }

  if (offer.type === "job") {
    return [
      { label: "Должность", value: offer.jobMeta?.position ?? "—" },
      { label: "Доход", value: offer.jobMeta?.income ?? "по договорённости" },
      { label: "График", value: offer.jobMeta?.schedule ?? "гибкий" },
    ];
  }

  return [
    { label: "Формат", value: offer.cardTerms?.service ?? "онлайн" },
    { label: "Стоимость", value: offer.cardTerms?.cashback ?? "0 \u20BD" },
    { label: "Время", value: "5 минут" },
  ];
}

export function pskText(offer: Offer): string {
  if (offer.pskMin === 0 && offer.pskMax === 0) return "0% годовых";
  if (offer.pskMin === 0) return `0\u2013${percent(offer.pskMax)} годовых`;
  return `${percent(offer.pskMin)}\u2013${percent(offer.pskMax)} годовых`;
}

export function updatedText(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

export function isMfo(offer: Offer): boolean {
  return offer.type === "mfo";
}

export const SORT_OPTIONS = [
  { value: "approval", label: "По шансу одобрения" },
  { value: "overpay", label: "По переплате" },
  { value: "rate", label: "По ставке" },
  { value: "rating", label: "По рейтингу" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];
