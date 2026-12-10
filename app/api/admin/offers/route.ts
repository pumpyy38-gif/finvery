import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { deleteOffer, getOffers, setOfferPublished, upsertOffer } from "@/lib/db";
import type { Offer } from "@/lib/types";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ offers: getOffers({ includeDrafts: true }) });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await request.json()) as { action?: string; id?: string; offer?: Offer; published?: boolean };

  if (body.action === "delete" && body.id) {
    deleteOffer(body.id);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "publish" && body.id && typeof body.published === "boolean") {
    const updated = setOfferPublished(body.id, body.published);
    return NextResponse.json({ ok: Boolean(updated), offer: updated });
  }

  if (body.action === "save" && body.offer) {
    const offer = body.offer;
    if (!offer.id || !offer.slug || !offer.name) {
      return NextResponse.json({ error: "id, slug и name обязательны" }, { status: 400 });
    }
    upsertOffer(offer);
    return NextResponse.json({ ok: true, offer });
  }

  return NextResponse.json({ error: "unknown action" }, { status: 400 });
}

export async function PUT() {
  if (!(await isAdmin())) return redirect("/admin/login");
  return NextResponse.json({ error: "use POST" }, { status: 405 });
}
