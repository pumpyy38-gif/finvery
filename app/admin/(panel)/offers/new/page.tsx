import { OfferForm } from "@/components/admin/OfferForm";
import { emptyOffer } from "@/lib/offer-defaults";

export const metadata = { title: "Новое предложение — админка", robots: { index: false } };

export default function NewOfferPage() {
  return <OfferForm initial={emptyOffer()} isNew />;
}
