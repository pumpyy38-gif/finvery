import type { Offer } from "./types";

/**
 * Порядок «топовых» предложений на витрине займов.
 * Используется только для сортировки «по шансу одобрения»,
 * чтобы лучшие офферы были сверху, а первые три получали золотую метку.
 */
const FEATURED = [
  // порядок по EPC из кабинета Leads (доход с клика), а не по «красоте» бренда
  "юкки",
  "быстроденьги",
  "займер",
  "вебзайм",
  "moneyman",
  "кредиска",
  "zaymigo",
  "небус",
  "простой вопрос",
  "platiza",
  "greenmoney",
  "альфа деньги",
  "creditplus",
  "срочно деньги",
  "credit7",
  "деньги сразу",
  "webbankir",
  "лайк мани",
];

export function featuredRank(offer: Offer): number {
  const name = offer.name.toLowerCase();
  const index = FEATURED.findIndex((brand) => name.includes(brand));
  return index === -1 ? FEATURED.length : index;
}

export function orderFeatured(list: Offer[]): Offer[] {
  return [...list].sort((a, b) => featuredRank(a) - featuredRank(b));
}

export const FEATURED_BADGE = "Автоматическое одобрение";
