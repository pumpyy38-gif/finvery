import { NextResponse } from "next/server";
import { getOffers, trackClick } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const offer = getOffers({ includeDrafts: true }).find((o) => o.id === id);
  if (!offer) return NextResponse.redirect(new URL("/", request.url), { status: 302 });

  try {
    trackClick(offer.id);
  } catch {
    /* статистика не должна ломать переход */
  }

  let target: URL;
  try {
    target = new URL(offer.offerUrl);
  } catch {
    return NextResponse.redirect(new URL("/", request.url), { status: 302 });
  }

  if (!["http:", "https:"].includes(target.protocol)) {
    return NextResponse.redirect(new URL("/", request.url), { status: 302 });
  }

  return NextResponse.redirect(target.toString(), { status: 302 });
}
