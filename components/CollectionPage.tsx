import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, RefreshCw } from "lucide-react";
import type { Offer } from "@/lib/types";
import type { CollectionConfig } from "@/data/collections";
import { CatalogView } from "./CatalogView";
import { OfferCard } from "./OfferCard";
import { FaqList } from "./FaqList";
import { Breadcrumbs } from "./Breadcrumbs";
import { DEMO_NOTE } from "@/lib/copy";
import { articlesForCollection } from "@/lib/related";

type Props = {
  config: CollectionConfig;
  items: Offer[];
  crumbs: { href?: string; label: string }[];
  related: { href: string; label: string }[];
};

export function CollectionPage({ config, items, crumbs, related }: Props) {
  const guides = articlesForCollection(config, 3);
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: config.h1,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 10).map((offer, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: offer.name,
      url: `https://finvery.ru/offer/${offer.slug}`,
    })),
  };

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-3 max-w-[900px] text-[28px] leading-tight sm:text-[36px]">{config.h1}</h1>
          <p className="mt-3 max-w-[780px] text-[15px] leading-relaxed text-muted sm:text-[16px]">
            {config.lead}
          </p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {config.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2 text-[13px] text-ink sm:text-[14px]">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
                {bullet}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw size={12} aria-hidden="true" />
              Обновлено {new Date(config.updatedAt).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
            </span>
            <span>18+</span>
            <span>Решение принимает кредитор</span>
          </div>
        </div>
      </div>

      <div className="container-fv py-6">
        {config.type === "mfo" ? (
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-[300px] animate-pulse rounded-[20px] bg-white" />
                ))}
              </div>
            }
          >
            <CatalogView
              initial={{
                tags: config.tags ?? [],
                amount: config.amount,
                term: config.term,
              }}
              title={config.h1}
            />
          </Suspense>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[22px] font-extrabold">Подходящие карты</h2>
              <p className="text-[13px] text-muted">Найдено {items.length} предложений</p>
            </div>
            <div className="mt-3 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2">
              {items.map((offer) => (
                <OfferCard key={offer.id} offer={offer} amount={0} term={0} />
              ))}
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-muted">
              Условия по картам указаны по данным банков на 10.12.2026 и могут отличаться от
              актуальных. Проверяйте тарифы на сайте банка. {DEMO_NOTE}
            </p>
          </>
        )}

        <section className="prose-fv mt-10 max-w-[820px]">
          {config.sections.map((section) => (
            <div key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.text}</p>
            </div>
          ))}
        </section>

        <FaqList items={config.faq} withSchema />


        {guides.length > 0 && (
          <section className="mt-10 rounded-[20px] border border-line bg-white p-5">
            <h2 className="text-[20px] font-extrabold">Разобраться перед заявкой</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">
              Короткие разборы по теме этой подборки — с расчётами и без обещаний одобрения.
            </p>
            <ul className="mt-3 space-y-2">
              {guides.map((article) => (
                <li key={article.slug} className="flex gap-2 text-[14px] leading-relaxed">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <Link href={`/stati/${article.slug}`} className="text-ink underline-offset-2 hover:text-accent hover:underline">
                    {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-10 rounded-[20px] border border-line bg-white p-5">
          <h2 className="text-[20px] font-extrabold">Другие подборки</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {related.map((item) => (
              <Link key={item.href} href={item.href} className="chip">
                {item.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
    </>
  );
}
