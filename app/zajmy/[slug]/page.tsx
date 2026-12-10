import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/CollectionPage";
import { collectionOffers, getCollection, mfoCollections } from "@/data/collections";
import { getOffers } from "@/lib/db";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const config = getCollection(slug, "mfo");
  if (!config) return {};
  return {
    title: config.title,
    description: config.description,
    alternates: { canonical: `/zajmy/${config.slug}` },
    openGraph: {
      title: config.title,
      description: config.description,
      url: `/zajmy/${config.slug}`,
    },
  };
}

const RELATED = [
  { href: "/zajmy", label: "Все микрозаймы" },
  { href: "/zajmy/pervyj-zajm", label: "Первый займ под 0%" },
  { href: "/zajmy/po-pasportu", label: "По паспорту" },
  { href: "/zajmy/10000", label: "Займ 10 000 ₽" },
  { href: "/zajmy/30000", label: "Займ 30 000 ₽" },
  { href: "/zajmy/na-kartu", label: "На карту" },
  { href: "/zajmy/bez-procentov", label: "Без процентов" },
  { href: "/zajmy/s-plohoj-kreditnoj-istoriej", label: "С плохой КИ" },
  { href: "/zajmy/srochno", label: "Срочно" },
  { href: "/podbor", label: "Проверка шансов" },
];

export default async function ZajmyCollectionPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const config = getCollection(slug, "mfo");
  if (!config) notFound();

  return (
    <CollectionPage
      config={config}
      items={collectionOffers(config, getOffers())}
      crumbs={[{ href: "/", label: "Главная" }, { href: "/zajmy", label: "Займы" }, { label: config.h1.split(":")[0] }]}
      related={RELATED.filter((item) => item.href !== `/zajmy/${config.slug}`)}
    />
  );
}
