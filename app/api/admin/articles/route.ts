import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { deleteArticle, getArticles, upsertArticle } from "@/lib/db";
import type { Article } from "@/lib/types";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ articles: getArticles() });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await request.json()) as { action?: string; article?: Article; slug?: string };

  if (body.action === "delete" && body.slug) {
    deleteArticle(body.slug);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "save" && body.article) {
    const a = body.article;
    if (!a.slug || !a.title) return NextResponse.json({ error: "slug и title обязательны" }, { status: 400 });
    upsertArticle(a);
    return NextResponse.json({ ok: true, article: a });
  }

  return NextResponse.json({ error: "unknown action" }, { status: 400 });
}
