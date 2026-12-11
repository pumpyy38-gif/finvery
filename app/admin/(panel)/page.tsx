import Link from "next/link";
import { Plus, TrendingUp, Wallet, Eye, EyeOff } from "lucide-react";
import { getClicks, getOffers } from "@/lib/db";
import { rub } from "@/lib/format";

export const metadata = { title: "Обзор — админка", robots: { index: false } };

export default function AdminDashboard() {
  const offers = getOffers({ includeDrafts: true });
  const clicks = getClicks();
  const totalClicks = clicks.reduce((sum, c) => sum + c.count, 0);
  const published = offers.filter((o) => o.published !== false).length;
  const top = clicks.slice(0, 5).map((c) => ({
    ...c,
    offer: offers.find((o) => o.id === c.id),
  }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold">Обзор</h1>
          <p className="mt-1 text-[13px] text-muted">Коротко о том, что происходит на сайте.</p>
        </div>
        <Link href="/admin/offers/new" className="btn btn-primary btn-sm">
          <Plus size={16} aria-hidden="true" />
          Добавить предложение
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Предложений", value: offers.length, hint: `опубликовано ${published}` },
          { label: "Переходов по ссылкам", value: totalClicks, hint: "за всё время" },
          { label: "Средняя оценка", value: (
            offers.filter((o) => o.rating !== null).reduce((s, o) => s + (o.rating ?? 0), 0) /
            Math.max(1, offers.filter((o) => o.rating !== null).length)
          ).toFixed(1).replace(".", ","), hint: "по карточкам" },
          { label: "Черновиков", value: offers.length - published, hint: "не видны на сайте" },
        ].map((card) => (
          <div key={card.label} className="card p-4">
            <p className="text-[12px] text-muted">{card.label}</p>
            <p className="num mt-1 font-display text-[26px] font-extrabold leading-none text-ink">{card.value}</p>
            <p className="mt-1.5 text-[11px] text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold">Популярные переходы</h2>
            <TrendingUp size={16} className="text-muted" aria-hidden="true" />
          </div>
          {top.length === 0 ? (
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              Пока нет переходов. Как только посетитель нажмёт «Получить деньги», статистика
              появится здесь.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {top.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0 truncate text-[13px] font-medium text-ink">
                    {item.offer?.name ?? item.id}
                  </span>
                  <span className="num shrink-0 text-[13px] font-semibold text-ink">{item.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold">Последние предложения</h2>
            <Wallet size={16} className="text-muted" aria-hidden="true" />
          </div>
          <ul className="mt-3 divide-y divide-line">
            {offers.slice(0, 5).map((offer) => (
              <li key={offer.id} className="flex items-center justify-between gap-3 py-2.5">
                <Link href={`/admin/offers/${offer.id}`} className="min-w-0 truncate text-[13px] font-medium text-ink hover:text-accent">
                  {offer.name}
                </Link>
                <span className="flex shrink-0 items-center gap-2 text-[12px] text-muted">
                  {offer.type === "mfo" ? rub(offer.amountMax) : offer.type}
                  {offer.published === false ? (
                    <EyeOff size={13} aria-label="черновик" />
                  ) : (
                    <Eye size={13} aria-label="опубликовано" />
                  )}
                </span>
              </li>
            ))}
          </ul>
          <Link href="/admin/offers" className="mt-3 inline-block text-[12px] font-semibold text-accent hover:underline">
            Все предложения
          </Link>
        </section>
      </div>

      <p className="mt-6 rounded-[14px] border border-line bg-white p-4 text-[12px] leading-relaxed text-muted">
        Данные хранятся в файле <code>storage/db.json</code> на сервере. При правке предложения
        страницы каталога обновляются сразу — пересборка сайта не нужна.
      </p>
    </div>
  );
}
