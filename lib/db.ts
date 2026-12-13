import fs from "node:fs";
import path from "node:path";
import { offers as seedOffers } from "@/data/offers";
import { articles as seedArticles } from "@/data/articles";
import { dedupeOffers } from "./dedupe";
import type { Article, Offer, UserReview } from "./types";

export type ClickStat = { id: string; count: number; lastAt: string };

export type Db = {
  version: number;
  offers: Offer[];
  articles: Article[];
  clicks: Record<string, ClickStat>;
  reviews?: UserReview[];
  updatedAt: string;
};

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "storage");
const DB_FILE = path.join(DATA_DIR, "db.json");

function seed(): Db {
  return {
    version: 1,
    offers: seedOffers.map((o) => ({ ...o, published: true })),
    articles: seedArticles,
    clicks: {},
    reviews: [],
    updatedAt: new Date().toISOString(),
  };
}

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function getDb(): Db {
  ensureDir();
  if (!fs.existsSync(DB_FILE)) {
    const fresh = seed();
    writeDb(fresh);
    return fresh;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Db;
    if (!Array.isArray(parsed.offers)) throw new Error("bad db");
    return parsed;
  } catch {
    const fresh = seed();
    writeDb(fresh);
    return fresh;
  }
}

function writeDb(db: Db) {
  ensureDir();
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_FILE);
}

export function getOffers(options: { includeDrafts?: boolean } = {}): Offer[] {
  const db = getDb();
  if (options.includeDrafts) return db.offers;
  return dedupeOffers(db.offers.filter((o) => o.published !== false));
}

export function getOfferBySlug(slug: string): Offer | undefined {
  return getOffers().find((o) => o.slug === slug);
}

export function getArticles(): Article[] {
  return getDb().articles;
}

export function getArticleBySlug(slug: string): Article | undefined {
  return getDb().articles.find((a) => a.slug === slug);
}

export function getClicks(): ClickStat[] {
  return Object.values(getDb().clicks).sort((a, b) => b.count - a.count);
}

export function trackClick(id: string) {
  const db = getDb();
  const prev = db.clicks[id];
  db.clicks[id] = { id, count: (prev?.count ?? 0) + 1, lastAt: new Date().toISOString() };
  db.updatedAt = new Date().toISOString();
  writeDb(db);
}

export function upsertOffer(input: Offer): Offer {
  const db = getDb();
  const index = db.offers.findIndex((o) => o.id === input.id);
  if (index >= 0) db.offers[index] = input;
  else db.offers.unshift(input);
  db.updatedAt = new Date().toISOString();
  writeDb(db);
  return input;
}

export function deleteOffer(id: string) {
  const db = getDb();
  db.offers = db.offers.filter((o) => o.id !== id);
  delete db.clicks[id];
  db.updatedAt = new Date().toISOString();
  writeDb(db);
}

export function setOfferPublished(id: string, published: boolean) {
  const db = getDb();
  const offer = db.offers.find((o) => o.id === id);
  if (!offer) return null;
  offer.published = published;
  db.updatedAt = new Date().toISOString();
  writeDb(db);
  return offer;
}

export function upsertArticle(article: Article): Article {
  const db = getDb();
  const index = db.articles.findIndex((a) => a.slug === article.slug);
  if (index >= 0) db.articles[index] = article;
  else db.articles.unshift(article);
  db.updatedAt = new Date().toISOString();
  writeDb(db);
  return article;
}

export function deleteArticle(slug: string) {
  const db = getDb();
  db.articles = db.articles.filter((a) => a.slug !== slug);
  db.updatedAt = new Date().toISOString();
  writeDb(db);
}

export function resetDb() {
  writeDb(seed());
}

// ── Отзывы посетителей ────────────────────────────────────────────────

export function getReviews(filter: { offerSlug?: string; status?: UserReview["status"] } = {}): UserReview[] {
  const all = getDb().reviews ?? [];
  return all
    .filter((r) => (filter.offerSlug ? r.offerSlug === filter.offerSlug : true))
    .filter((r) => (filter.status ? r.status === filter.status : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function addReview(input: Omit<UserReview, "id" | "createdAt" | "status">): UserReview {
  const db = getDb();
  const review: UserReview = {
    ...input,
    id: `rv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  db.reviews = [review, ...(db.reviews ?? [])];
  db.updatedAt = new Date().toISOString();
  writeDb(db);
  return review;
}

export function setReviewStatus(id: string, status: UserReview["status"]): UserReview | null {
  const db = getDb();
  const review = (db.reviews ?? []).find((r) => r.id === id);
  if (!review) return null;
  review.status = status;
  db.updatedAt = new Date().toISOString();
  writeDb(db);
  return review;
}

export function deleteReview(id: string): boolean {
  const db = getDb();
  const before = (db.reviews ?? []).length;
  db.reviews = (db.reviews ?? []).filter((r) => r.id !== id);
  db.updatedAt = new Date().toISOString();
  writeDb(db);
  return db.reviews.length < before;
}

/** Средняя оценка и количество опубликованных отзывов по офферу */
export function reviewStats(offerSlug: string): { avg: number | null; count: number } {
  const published = getReviews({ offerSlug, status: "published" });
  if (!published.length) return { avg: null, count: 0 };
  const avg = published.reduce((s, r) => s + r.rating, 0) / published.length;
  return { avg: Math.round(avg * 10) / 10, count: published.length };
}
