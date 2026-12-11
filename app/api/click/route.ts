import { NextResponse } from "next/server";
import { getOffers, trackClick } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { id?: string };
    const id = String(body?.id ?? "");
    if (!id) return new NextResponse(null, { status: 204 });
    const offer = getOffers({ includeDrafts: true }).find((o) => o.id === id);
    if (offer) trackClick(offer.id);
  } catch {
    /* статистика не должна ломать переход */
  }
  return new NextResponse(null, { status: 204 });
}
