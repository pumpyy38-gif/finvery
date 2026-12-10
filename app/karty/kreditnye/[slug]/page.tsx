import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/CollectionPage";
import { collectionOffers, getCollection } from "@/data/collections";
import { getOffers } from "@/lib/db";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const config = getCollection(slug, "credit");
  if (!config) return {};
  return {
    title: config.title,
    description: config.description,
    alternates: { canonical: `/karty/kreditnye/${config.slug}` },
  };
}

export default async function CreditCollectionPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const config = getCollection(slug, "credit");
  if (!config) notFound();

  return (
    <CollectionPage
      config={config}
      items={collectionOffers(config, getOffers())}
      crumbs={[
        { href: "/", label: "Главная" },
        { href: "/karty/kreditnye", label: "Кредитные карты" },
        { label: config.h1.split(":")[0] },
      ]}
      related={[
        { href: "/karty/kreditnye", label: "Все кредитные карты" },
        { href: "/karty/kreditnye/120-dnej", label: "120 дней" },
        { href: "/karty/kreditnye/bez-spravok", label: "Без справок" },
        { href: "/karty/kreditnye/bolshoj-limit", label: "Большой лимит" },
        { href: "/karty/debetovye", label: "Дебетовые карты" },
        { href: "/zajmy", label: "Микрозаймы" },
      ].filter((item) => item.href !== `/karty/kreditnye/${config.slug}`)}
    />
  );
}
