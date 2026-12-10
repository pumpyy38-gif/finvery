import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getOffers } from "@/lib/db";
import { reviewsWord } from "@/lib/format";

export const metadata: Metadata = {
  title: "Отзывы о МФО и картах — оценки пользователей",
  description:
    "Отзывы о микрозаймах и картах: что пишут о скорости выдачи, ставках и поддержке. Рейтинги и количество отзывов по каждому предложению.",
  alternates: { canonical: "/otzyvy" },
};

export default function ReviewsPage() {
  const offers = getOffers();
  const withReviews = [...offers]
    .filter((o) => o.reviews.length > 0)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  const totalReviews = offers.reduce((sum, o) => sum + o.reviews.length, 0);
  const avgRating =
    offers.filter((o) => o.rating !== null).reduce((sum, o) => sum + (o.rating ?? 0), 0) /
    offers.filter((o) => o.rating !== null).length;

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: "Отзывы" }]} />
          <h1 className="mt-3 text-[28px] leading-tight sm:text-[36px]">Отзывы</h1>
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-muted">
            Оценки и отзывы по предложениям из базы. Мы не удаляем негатив, но убираем оскорбления,
            персональные данные и рекламу сторонних сервисов.
          </p>
        </div>
      </div>

      <div className="container-fv py-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card p-4">
            <p className="text-[12px] text-muted">Средняя оценка</p>
            <p className="num mt-1 font-display text-[28px] font-extrabold leading-none text-ink">
              {avgRating.toFixed(1)}
            </p>
            <div className="mt-1.5 flex gap-0.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={i < Math.round(avgRating) ? "fill-[#F59E0B] text-[#F59E0B]" : "text-[#DDE2EC]"}
                />
              ))}
            </div>
          </div>
          <div className="card p-4">
            <p className="text-[12px] text-muted">Отзывов в выборке</p>
            <p className="num mt-1 font-display text-[28px] font-extrabold leading-none text-ink">
              {totalReviews}
            </p>
            <p className="mt-1.5 text-[11px] text-muted">по {withReviews.length} предложениям</p>
          </div>
          <div className="card p-4">
            <p className="text-[12px] text-muted">Обновлено</p>
            <p className="mt-1 text-[16px] font-bold text-ink">10.12.2026</p>
            <p className="mt-1.5 text-[11px] leading-snug text-muted">
              Отзывы публикуются после модерации, оценки не влияют на порядок в каталоге
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {withReviews.map((offer) => (
            <section key={offer.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-[12px] text-[14px] font-bold text-white"
                  style={{ backgroundColor: offer.logoColor }}
                >
                  {offer.logoText}
                </span>
                <div className="min-w-0 flex-1">
                  <Link href={`/offer/${offer.slug}`} className="text-[16px] font-bold text-ink hover:text-accent">
                    {offer.name}
                  </Link>
                  <p className="text-[12px] text-muted">
                    {offer.rating !== null && `${offer.rating.toFixed(1)} · `}
                    {reviewsWord(offer.reviewsCount)}
                  </p>
                </div>
                <Link href={`/offer/${offer.slug}`} className="text-[13px] font-semibold text-accent hover:underline">
                  Условия
                </Link>
              </div>

              <ul className="mt-3 divide-y divide-line">
                {offer.reviews.map((review) => (
                  <li key={review.author} className="py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-ink">{review.author}</p>
                      <div className="flex items-center gap-1" aria-label={`Оценка ${review.rating} из 5`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={11}
                            aria-hidden="true"
                            className={i < review.rating ? "fill-[#F59E0B] text-[#F59E0B]" : "text-[#DDE2EC]"}
                          />
                        ))}
                        <span className="ml-1 text-[11px] text-muted">
                          {new Date(review.date).toLocaleDateString("ru-RU")}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{review.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="mt-6 rounded-[16px] border border-line bg-white p-4 text-[12px] leading-relaxed text-muted">
          Важно: отзывы и оценки в демонстрационной версии сервиса сгенерированы для показа работы
          интерфейса. Перед запуском они заменяются на реальные отзывы пользователей с проверкой
          факта оформления займа. Finvery не публикует отзывы, содержащие персональные данные
          третьих лиц, и не удаляет обоснованную критику.
        </p>
      </div>
    </>
  );
}
