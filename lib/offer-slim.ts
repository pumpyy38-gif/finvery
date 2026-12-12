import type { Offer } from "./types";

/**
 * Поля, которые не нужны клиентским компонентам (каталог, сравнение, калькулятор),
 * но заметно раздувают RSC-пейлоад: длинные тексты, отзывы, FAQ.
 * На карточке оффера они рендерятся сервером из полного объекта.
 */
const HEAVY_FIELDS = [
  "about",
  "highlights",
  "pros",
  "attention",
  "reviews",
  "faq",
  "epc",
  "cr",
  "payout",
] as const;

export function slimOffer(offer: Offer): Offer {
  const copy = { ...offer } as Record<string, unknown>;
  for (const field of HEAVY_FIELDS) delete copy[field];
  return copy as unknown as Offer;
}

export function slimOffers(offers: Offer[]): Offer[] {
  return offers.map(slimOffer);
}
