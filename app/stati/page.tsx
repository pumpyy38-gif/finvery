import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getArticles } from "@/lib/db";

export const metadata: Metadata = {
  title: "Статьи о займах, картах и кредитной истории",
  description:
    "Разборы условий договоров, расчёты переплаты и планы действий при отказе. Материалы редакции Finvery без воды и рекламных обещаний.",
  alternates: { canonical: "/stati" },
};

export default function ArticlesPage() {
  const articles = getArticles();
  const sorted = [...articles].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: "Статьи" }]} />
          <h1 className="mt-3 text-[28px] leading-tight sm:text-[36px]">Статьи</h1>
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-muted">
            Как читать договор, считать переплату и действовать, если пришёл отказ. Без
            «секретных схем» и обещаний одобрения.
          </p>
        </div>
      </div>

      <div className="container-fv py-6">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((article) => (
            <Link
              key={article.slug}
              href={`/stati/${article.slug}`}
              className="card group flex flex-col p-5 transition-shadow hover:shadow-[0_16px_40px_-16px_rgba(12,18,32,0.18)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="badge bg-accent-soft text-accent">{article.category}</span>
                <span className="text-[11px] text-muted">
                  {new Date(article.date).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
                </span>
              </div>
              <h2 className="mt-3 text-[19px] font-bold leading-snug group-hover:text-accent">
                {article.title}
              </h2>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{article.description}</p>
              <p className="mt-4 text-[12px] text-muted">
                {article.readingTime} мин · {article.author}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
