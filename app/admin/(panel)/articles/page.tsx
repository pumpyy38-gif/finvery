import Link from "next/link";
import { Plus, Pencil } from "lucide-react";
import { getArticles } from "@/lib/db";

export const metadata = { title: "Статьи — админка", robots: { index: false } };

export default function AdminArticlesPage() {
  const articles = [...getArticles()].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold">Статьи</h1>
          <p className="mt-1 text-[13px] text-muted">Всего {articles.length}</p>
        </div>
        <Link href="/admin/articles/new" className="btn btn-primary btn-sm">
          <Plus size={16} aria-hidden="true" />
          Новая статья
        </Link>
      </div>

      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-[16px] border border-line bg-white">
        {articles.map((article) => (
          <li key={article.slug} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <Link href={`/admin/articles/${article.slug}`} className="block truncate text-[14px] font-semibold text-ink hover:text-accent">
                {article.title}
              </Link>
              <p className="text-[11px] text-muted">
                /stati/{article.slug} · {new Date(article.date).toLocaleDateString("ru-RU")}
              </p>
            </div>
            <Link
              href={`/admin/articles/${article.slug}`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-muted hover:bg-page hover:text-ink"
              aria-label={`Редактировать ${article.title}`}
            >
              <Pencil size={15} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
