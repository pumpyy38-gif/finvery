import { OfferForm, emptyOffer } from "@/components/admin/OfferForm";

export const metadata = { title: "Новое предложение — админка", robots: { index: false } };

export default function NewOfferPage() {
  return <OfferForm initial={emptyOffer()} isNew />;
}
