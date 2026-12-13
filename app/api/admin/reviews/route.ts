import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { deleteReview, getReviews, setReviewStatus } from "@/lib/db";
import type { UserReview } from "@/lib/types";

export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const status = url.searchParams.get("status") as UserReview["status"] | null;
  return NextResponse.json({
    reviews: getReviews(status ? { status } : {}),
    counts: {
      pending: getReviews({ status: "pending" }).length,
      published: getReviews({ status: "published" }).length,
      hidden: getReviews({ status: "hidden" }).length,
    },
  });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    id?: string;
    status?: UserReview["status"];
  };

  if (body.action === "delete" && body.id) {
    return NextResponse.json({ ok: deleteReview(body.id) });
  }

  if (body.action === "status" && body.id && body.status) {
    if (!["pending", "published", "hidden"].includes(body.status)) {
      return NextResponse.json({ error: "bad status" }, { status: 400 });
    }
    const review = setReviewStatus(body.id, body.status);
    return NextResponse.json({ ok: Boolean(review), review });
  }

  return NextResponse.json({ error: "unknown action" }, { status: 400 });
}
