"use client";

import { useEffect, useState } from "react";
import { Check, EyeOff, Trash2, Star } from "lucide-react";

type Review = {
  id: string;
  offerSlug: string;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
  status: "pending" | "published" | "hidden";
};

const TABS: { key: "pending" | "published" | "hidden"; label: string }[] = [
  { key: "pending", label: "На проверке" },
  { key: "published", label: "Опубликованные" },
  { key: "hidden", label: "Скрытые" },
];

export function ReviewsAdmin() {
  const [tab, setTab] = useState<"pending" | "published" | "hidden">("pending");
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load(status = tab) {
    setLoading(true);
    const res = await fetch(`/api/admin/reviews?status=${status}`);
    const data = (await res.json().catch(() => ({}))) as { reviews?: Review[] };
    setItems(data.reviews ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  async function act(id: string, action: "status" | "delete", status?: Review["status"]) {
    setBusy(id);
    await fetch("/api/admin/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, id, status }),
    });
    setBusy(null);
    await load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-extrabold">Отзывы</h1>
          <p className="mt-1 text-[13px] text-muted">
            Отзывы с сайта попадают сюда как «На проверке». На карточке видны только опубликованные.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
              tab === t.key ? "bg-accent text-white" : "bg-white text-ink hover:text-accent"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-6 text-[13px] text-muted">Загружаю…</p>
      ) : items.length === 0 ? (
        <p className="mt-6 rounded-[16px] border border-line bg-white p-4 text-[13px] text-muted">
          Здесь пусто.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((r) => (
            <article key={r.id} className="rounded-[16px] border border-line bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-semibold text-ink">{r.author}</p>
                  <span className="text-[12px] text-muted">/offer/{r.offerSlug}</span>
                </div>
                <div className="flex items-center gap-1" aria-label={`Оценка ${r.rating} из 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      aria-hidden="true"
                      className={i < r.rating ? "fill-[#F59E0B] text-[#F59E0B]" : "text-[#DDE2EC]"}
                    />
                  ))}
                  <span className="ml-1 text-[12px] text-muted">
                    {new Date(r.createdAt).toLocaleString("ru-RU")}
                  </span>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-muted">{r.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {r.status !== "published" && (
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => act(r.id, "status", "published")}
                    className="btn btn-primary btn-sm disabled:opacity-60"
                  >
                    <Check size={14} aria-hidden="true" /> Опубликовать
                  </button>
                )}
                {r.status !== "hidden" && (
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => act(r.id, "status", "hidden")}
                    className="btn btn-ghost btn-sm disabled:opacity-60"
                  >
                    <EyeOff size={14} aria-hidden="true" /> Скрыть
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy === r.id}
                  onClick={() => act(r.id, "delete")}
                  className="btn btn-ghost btn-sm text-danger disabled:opacity-60"
                >
                  <Trash2 size={14} aria-hidden="true" /> Удалить
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
