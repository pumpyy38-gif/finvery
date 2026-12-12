import { getArticles } from "@/lib/db";
import type { Article } from "@/lib/types";
import type { CollectionConfig } from "@/data/collections";

/** Служебные слова, которые не помогают понять тему. */
const STOP = new Set([
  "займ","займы","займа","займов","мфо","деньги","денег","что","как","или","для","без","при","это",
  "весь","всех","все","они","она","его","её","так","там","уже","если","когда","чтобы","который",
  "можно","нужно","есть","будет","быть","только","тоже","ещё","очень","самый","более","менее",
  "кредит","кредиты","онлайн","взять","получить","2026","год","года",
]);

function tokens(source: string): string[] {
  return source
    .toLowerCase()
    .replace(/[^a-zа-яё0-9\s-]/gi, " ")
    .split(/\s+/)
    .map((w) => w.replace(/-/g, ""))
    .filter((w) => w.length >= 4 && !STOP.has(w));
}

function score(target: Set<string>, text: string): number {
  let s = 0;
  for (const t of tokens(text)) if (target.has(t)) s += 1;
  return s;
}

/**
 * Статьи, которые логично предложить под подборкой.
 * Подбор тем — из заголовка, описания, лида и тегов; статья — из названия, описания и категории.
 */
export function articlesForCollection(config: CollectionConfig, limit = 3): Article[] {
  const target = new Set(
    tokens([config.h1, config.title, config.description, config.lead, (config.tags ?? []).join(" ")].join(" ")),
  );
  return getArticles()
    .map((article) => ({
      article,
      s: score(target, [article.title, article.description, article.category].join(" ")),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.article);
}

/** Подборки, релевантные статье — обратная ссылка из текста в каталог. */
export function collectionsForArticle(
  article: Article,
  collections: CollectionConfig[],
  limit = 3,
): CollectionConfig[] {
  const target = new Set(tokens([article.title, article.description, article.category].join(" ")));
  return collections
    .filter((c) => c.type === "mfo")
    .map((config) => ({ config, s: score(target, [config.h1, config.title, config.description].join(" ")) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.config);
}
