import type { MetadataRoute } from "next";
import { getArticles, getOffers } from "@/lib/db";
import { collections } from "@/data/collections";

const BASE = "https://finvery.ru";

export default function sitemap(): MetadataRoute.Sitemap {
  const offers = getOffers();
  const articles = getArticles();
  const today = new Date();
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

  return [
    ...staticRoutes.map((route) => ({
      url: `${BASE}${route.path}`,
      lastModified: today,
      changeFrequency: route.freq,
      priority: route.priority,
    })),
    ...collections
      .filter((c) => c.type === "mfo")
      .map((c) => ({
      url: `${BASE}/zajmy/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...collections
      .filter((c) => c.type === "debit")
      .map((c) => ({
      url: `${BASE}/karty/debetovye/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...collections
      .filter((c) => c.type === "credit")
      .map((c) => ({
      url: `${BASE}/karty/kreditnye/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...offers.map((offer) => ({
      url: `${BASE}/offer/${offer.slug}`,
      lastModified: new Date(offer.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...articles.map((article) => ({
      url: `${BASE}/stati/${article.slug}`,
      lastModified: new Date(article.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

export const dynamic = "force-dynamic";
