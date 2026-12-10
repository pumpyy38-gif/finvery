import { getOffers } from "@/lib/db";
import { OffersTable } from "@/components/admin/OffersTable";

export const metadata = { title: "Предложения — админка", robots: { index: false } };

export default function AdminOffersPage() {
  return <OffersTable offers={getOffers({ includeDrafts: true })} />;
}
