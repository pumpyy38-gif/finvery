import { notFound } from "next/navigation";
import { getOffers } from "@/lib/db";
import { OfferForm } from "@/components/admin/OfferForm";

export const metadata = { title: "Редактирование — админка", robots: { index: false } };

export default async function EditOfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const offer = getOffers({ includeDrafts: true }).find((o) => o.id === id || o.slug === id);
  if (!offer) notFound();

  return <OfferForm initial={offer} isNew={false} />;
}
