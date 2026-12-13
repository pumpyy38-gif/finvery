import { NextResponse } from "next/server";
import { getOffers, trackClick } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // ищем и по id, и по slug: у офферов из партнёрской сети id вида leads-11209, а ссылки на сайте — /go/<slug>
  const offer = getOffers({ includeDrafts: true }).find((o) => o.id === id || o.slug === id);
  if (!offer) return new NextResponse(null, { status: 302, headers: { Location: "/" } });

  try {
    trackClick(offer.id);
  } catch {
    /* статистика не должна ломать переход */
  }

  let target: URL;
  try {
    target = new URL(offer.offerUrl);
  } catch {
    return new NextResponse(null, { status: 302, headers: { Location: "/" } });
  }

  if (!["http:", "https:"].includes(target.protocol)) {
    return new NextResponse(null, { status: 302, headers: { Location: "/" } });
  }

  return NextResponse.redirect(target.toString(), { status: 302 });
}
