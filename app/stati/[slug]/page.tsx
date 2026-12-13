import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ShareButtons } from "@/components/ShareButtons";
import { getArticleBySlug, getArticles } from "@/lib/db";
import { collectionsForArticle } from "@/lib/related";
import { collections } from "@/data/collections";

type Params = { slug: string };

const COVERS: Record<string, string> = {
  "Безопасность": "/brand/dzen-3.png",
  "Практика": "/brand/dzen-2.png",
  "Как выбрать": "/brand/dzen-1.png",
  "Кредитная история": "/brand/dzen-5.png",
};

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: `/stati/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      publishedTime: article.date,
      authors: [article.author],
      url: `/stati/${article.slug}`,
      images: [
        {
          url: COVERS[article.category] ?? "/brand/og.png",
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
      images: [COVERS[article.category] ?? "/brand/og.png"],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  // «Читайте также» по совпадению темы: общие значимые слова в заголовке, затем та же рубрика
  const stop = new Set(["займ","займы","займа","кредит","кредиты","что","как","или","для","при","без","по","на","и","в","с","не","это","когда","где","почему","какой"]);
  const words = (t: string) =>
    new Set(t.toLowerCase().replace(/[^a-zа-яё0-9 ]/gi, " ").split(/\s+/).filter((w) => w.length > 3 && !stop.has(w)));
  const mine = words(article.title + " " + (article.description ?? ""));
  const related = getArticles()
    .filter((a) => a.slug !== article.slug)
    .map((a) => {
      const other = words(a.title + " " + (a.description ?? ""));
      let score = 0;
      mine.forEach((w) => { if (other.has(w)) score += 2; });
      if (a.category === article.category) score += 1;
      return { a, score };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map((x) => x.a);
  const relevantCollections = collectionsForArticle(article, collections, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.date,
    dateModified: article.date,
    author: {
      "@type": "Person",
      name: article.author,
      url: "https://finvery.ru/avtory/anna-severova",
    },
    publisher: { "@type": "Organization", name: "Finvery", url: "https://finvery.ru" },
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://finvery.ru/stati/${article.slug}` },
    articleSection: article.category,
  };

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs
            items={[
              { href: "/", label: "Главная" },
              { href: "/stati", label: "Статьи" },
              { label: article.category },
            ]}
          />
          <h1 className="mt-3 max-w-[860px] text-[28px] leading-tight sm:text-[36px]">{article.title}</h1>
          <p className="mt-3 max-w-[760px] text-[15px] leading-relaxed text-muted sm:text-[16px]">
            {article.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted">
            <Link href="/avtory/anna-severova" className="font-medium text-accent hover:underline">
              {article.author}
            </Link>
            <span>
              {new Date(article.date).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
            </span>
            <span>{article.readingTime} мин чтения</span>
            <span>18+</span>
          </div>
        </div>
      </div>

      <div className="container-fv py-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
          <div>
            <article className="prose-fv max-w-[760px]" dangerouslySetInnerHTML={{ __html: article.content }} />
            <ShareButtons url={`https://finvery.ru/stati/${article.slug}`} title={article.title} />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-[84px] lg:self-start">
            <div className="rounded-[20px] border border-line bg-white p-4">
              <h2 className="text-[15px] font-bold">Проверить свои шансы</h2>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                Шесть вопросов о доходе, занятости и истории — оценка профиля за 40 секунд.
              </p>
              <Link href="/podbor" className="btn btn-primary btn-sm mt-3 w-full">
                Проверить шансы
              </Link>
            </div>

            {relevantCollections.length > 0 && (
              <div className="rounded-[20px] border border-line bg-white p-4">
                <h2 className="text-[15px] font-bold">Подборки по теме</h2>
                <ul className="mt-2 space-y-2">
                  {relevantCollections.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/zajmy/${c.slug}`} className="text-[13px] leading-snug text-ink hover:text-accent">
                        {c.h1}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-[20px] border border-line bg-white p-4">
              <h2 className="text-[15px] font-bold">Читайте также</h2>
              <ul className="mt-2 space-y-2">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/stati/${item.slug}`} className="text-[13px] leading-snug text-ink hover:text-accent">
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[20px] bg-page p-4 text-[12px] leading-relaxed text-muted">
              Материал носит информационный характер и не является индивидуальной финансовой
              рекомендацией. Finvery не является кредитной организацией.
            </div>

            <Link href="/stati" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent hover:underline">
              <ArrowLeft size={14} aria-hidden="true" />
              Все статьи
            </Link>
          </aside>
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
