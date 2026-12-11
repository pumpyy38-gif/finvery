import type { Offer } from "./types";

/** Ключ бренда: убираем приставки вроде «Виртуальная карта», «(повторным клиентам)», VIP, NEW. */
export function brandKey(name: string): string {
  let s = name.toLowerCase();
  s = s.replace(/\([^)]*\)/g, " ");
  s = s.split(/\s[—–-]\s/)[0];
  s = s.replace(/\b(виртуальная карта|кредитная карта|дебетовая карта|карта|vip|new|online|повторным клиентам)\b/g, " ");
  return s.replace(/\s+/g, " ").trim();
}

/** Оставляет по одному предложению на бренд внутри одного типа продукта. */
export function dedupeOffers(list: Offer[]): Offer[] {
  const seen = new Set<string>();
  return list.filter((offer) => {
    const key = `${offer.type}|${brandKey(offer.name)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
