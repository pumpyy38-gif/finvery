import { getArticles, getOffers } from "@/lib/db";
import { collections } from "@/data/collections";

export const BASE = "https://finvery.ru";

type Entry = {
  url: string;
  lastModified: Date;
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
};

const staticRoutes: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, freq: "daily" },
  { path: "/zajmy", priority: 0.9, freq: "daily" },
  { path: "/kredity", priority: 0.8, freq: "weekly" },
  { path: "/rabota", priority: 0.7, freq: "weekly" },
  { path: "/podbor", priority: 0.8, freq: "weekly" },
  { path: "/karty/debetovye", priority: 0.8, freq: "weekly" },
  { path: "/karty/kreditnye", priority: 0.8, freq: "weekly" },
  { path: "/kreditnye-servisy", priority: 0.7, freq: "weekly" },
  { path: "/otzyvy", priority: 0.6, freq: "weekly" },
  { path: "/stati", priority: 0.7, freq: "weekly" },
  { path: "/kak-my-sostavlyaem-rejting", priority: 0.5, freq: "monthly" },
  { path: "/o-proekte", priority: 0.4, freq: "monthly" },
  { path: "/redakciya", priority: 0.4, freq: "monthly" },
  { path: "/avtory/anna-severova", priority: 0.4, freq: "monthly" },
  { path: "/kontakty", priority: 0.4, freq: "monthly" },
  { path: "/politika", priority: 0.3, freq: "monthly" },
  { path: "/pravila-rekomendaciy", priority: 0.3, freq: "monthly" },
  { path: "/cookies", priority: 0.3, freq: "monthly" },
  { path: "/soglasie", priority: 0.3, freq: "monthly" },
];

/** Разделы и доверительные страницы: меняются редко, дата — «сегодня». */
export function contentEntries(): Entry[] {
  const today = new Date();
  return staticRoutes.map((route) => ({
    url: `${BASE}${route.path}`,
    lastModified: today,
    changeFrequency: route.freq,
    priority: route.priority,
  }));
}

/** Статьи и разборы: дата — дата публикации материала. */
export function articleEntries(): Entry[] {
  return getArticles()
    .filter((article) => article.published !== false)
    .map((article) => ({
    url: `${BASE}/stati/${article.slug}`,
    lastModified: new Date(article.date),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
}

/** Карточки офферов: дата — когда в последний раз правили условия. */
export function offerEntries(): Entry[] {
  return getOffers().map((offer) => ({
    url: `${BASE}/offer/${offer.slug}`,
    lastModified: new Date(offer.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));
}

/** Подборки и срезы каталога: сумма, срок, ситуация, карты. */
export function collectionEntries(): Entry[] {
  const mfo = collections
    .filter((c) => c.type === "mfo")
    .map((c) => ({
      url: `${BASE}/zajmy/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  const debit = collections
    .filter((c) => c.type === "debit")
    .map((c) => ({
      url: `${BASE}/karty/debetovye/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  const credit = collections
    .filter((c) => c.type === "credit")
    .map((c) => ({
      url: `${BASE}/karty/kreditnye/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  return [...mfo, ...debit, ...credit];
}

export function toXml(entries: Entry[]): string {
  const body = entries
    .map(
      (e) =>
        `<url><loc>${e.url}</loc><lastmod>${e.lastModified.toISOString()}</lastmod>` +
        `<changefreq>${e.changeFrequency}</changefreq><priority>${e.priority}</priority></url>`,
    )
    .join("");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`
  );
}

export function xmlResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800",
    },
  });
}
