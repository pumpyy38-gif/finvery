import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/CollectionPage";
import { collectionOffers, getCollection } from "@/data/collections";
import { getOffers } from "@/lib/db";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const config = getCollection(slug, "debit");
  if (!config) return {};
  return {
    title: config.title,
    description: config.description,
    alternates: { canonical: `/karty/debetovye/${config.slug}` },
  };
}

export default async function DebitCollectionPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const config = getCollection(slug, "debit");
  if (!config) notFound();

  return (
    <CollectionPage
      config={config}
      items={collectionOffers(config, getOffers())}
      crumbs={[
        { href: "/", label: "Главная" },
        { href: "/karty/debetovye", label: "Дебетовые карты" },
        { label: config.h1.split(":")[0] },
      ]}
      related={[
        { href: "/karty/debetovye", label: "Все дебетовые карты" },
        { href: "/karty/debetovye/s-keshbekom", label: "С кэшбэком" },
        { href: "/karty/debetovye/besplatnoe-obsluzhivanie", label: "Без обслуживания" },
        { href: "/karty/debetovye/dlya-zarplaty", label: "Для зарплаты" },
        { href: "/karty/kreditnye", label: "Кредитные карты" },
        { href: "/zajmy", label: "Микрозаймы" },
      ].filter((item) => item.href !== `/karty/debetovye/${config.slug}`)}
    />
  );
}
