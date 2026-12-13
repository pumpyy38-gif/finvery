import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { addReview, getOffers } from "@/lib/db";

/** Простое ограничение: не больше 3 отзывов с одного IP за 10 минут */
const recent = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (recent.get(ip) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  recent.set(ip, list);
  return list.length > 3;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    offerSlug?: string;
    author?: string;
    rating?: number;
    text?: string;
    honey?: string;
  };

  // ловушка для ботов: скрытое поле должно остаться пустым
  if ((body.honey ?? "").trim() !== "") return NextResponse.json({ ok: true });

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Слишком много отзывов подряд. Попробуйте через 10 минут." }, { status: 429 });
  }

  const slug = (body.offerSlug ?? "").trim();
  const author = (body.author ?? "").trim().slice(0, 40);
  const text = (body.text ?? "").trim().replace(/\s+/g, " ");
  const rating = Number(body.rating);

  const offer = getOffers().find((o) => o.slug === slug);
  if (!offer) return NextResponse.json({ error: "Предложение не найдено" }, { status: 400 });
  if (author.length < 2) return NextResponse.json({ error: "Укажите имя — от 2 символов" }, { status: 400 });
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Оценка — от 1 до 5" }, { status: 400 });
  }
  if (text.length < 20) return NextResponse.json({ error: "Отзыв слишком короткий — минимум 20 символов" }, { status: 400 });
  if (text.length > 2000) return NextResponse.json({ error: "Отзыв длиннее 2000 символов" }, { status: 400 });
  // грубый фильтр ссылок и телефонов: такой отзыв отправится на ручную проверку в любом случае,
  // но рекламные вставки не должны попадать в очередь как «нормальные»
  const spammy = /(https?:\/\/|www\.|\+7\s?\(?\d{3}|\b8\s?\(?\d{3})/i.test(text);

  addReview({
    offerId: offer.id,
    offerSlug: offer.slug,
    author,
    rating: Math.round(rating),
    text,
    ipHash: createHash("sha256").update(ip).digest("hex").slice(0, 16),
  });

  return NextResponse.json({
    ok: true,
    message: spammy
      ? "Спасибо! Отзыв уйдёт на проверку — ссылки и телефоны мы публикуем только вручную."
      : "Спасибо! Отзыв появится после проверки модератором.",
  });
}
