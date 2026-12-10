"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import type { Offer } from "@/lib/types";
import { approvalLabel, rub, typeLabel } from "@/lib/format";

const TYPE_LABEL: Record<string, string> = {
  mfo: "Займ",
  debit: "Дебетовая",
  credit: "Кредитная",
  service: "Сервис",
};

export function OffersTable({ offers }: { offers: Offer[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return offers;
    return offers.filter(
      (o) => o.name.toLowerCase().includes(q) || o.slug.toLowerCase().includes(q) || o.legalName.toLowerCase().includes(q),
    );
  }, [offers, query]);

  async function send(payload: Record<string, unknown>) {
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      alert(data.error ?? "Не получилось сохранить");
      return false;
    }
    router.refresh();
    return true;
  }

  async function toggle(offer: Offer) {
    setBusy(offer.id);
    await send({ action: "publish", id: offer.id, published: offer.published === false });
    setBusy(null);
  }

  async function remove(offer: Offer) {
    if (!confirm(`Удалить «${offer.name}»? Действие необратимо.`)) return;
    setBusy(offer.id);
    await send({ action: "delete", id: offer.id });
    setBusy(null);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold">Предложения</h1>
          <p className="mt-1 text-[13px] text-muted">
            Всего {offers.length}, опубликовано {offers.filter((o) => o.published !== false).length}
          </p>
        </div>
        <Link href="/admin/offers/new" className="btn btn-primary btn-sm">
          <Plus size={16} aria-hidden="true" />
          Добавить предложение
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-[12px] border border-line bg-white px-3">
        <Search size={16} className="text-muted" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по названию или slug"
          aria-label="Поиск предложений"
          className="h-11 w-full bg-transparent text-[14px] outline-none"
        />
      </div>

      <div className="mt-3 overflow-x-auto rounded-[16px] border border-line bg-white">
        <table className="w-full min-w-[720px] text-[13px]">
          <thead>
            <tr className="border-b border-line text-left text-[12px] uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-medium">Название</th>
              <th className="px-3 py-3 font-medium">Тип</th>
              <th className="px-3 py-3 font-medium">Сумма</th>
              <th className="px-3 py-3 font-medium">Одобрение</th>
              <th className="px-3 py-3 font-medium">Статус</th>
              <th className="px-3 py-3 text-right font-medium">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((offer) => (
              <tr key={offer.id} className={busy === offer.id ? "opacity-50" : ""}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[11px] font-bold text-white"
                      style={{ backgroundColor: offer.logoColor }}
                    >
                      {offer.logoText}
                    </span>
                    <div className="min-w-0">
                      <Link href={`/admin/offers/${offer.id}`} className="block truncate font-semibold text-ink hover:text-accent">
                        {offer.name}
                      </Link>
                      <span className="text-[11px] text-muted">/offer/{offer.slug}</span>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 text-muted">{TYPE_LABEL[offer.type] ?? offer.type}</td>
                <td className="num px-3 py-3 text-muted">
                  {offer.type === "mfo" || offer.type === "credit" ? rub(offer.amountMax) : "—"}
                </td>
                <td className="px-3 py-3 text-muted">{approvalLabel(offer.approvalLevel)}</td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggle(offer)}
                    className={`badge h-6 ${
                      offer.published === false ? "bg-page text-muted" : "bg-success-soft text-success"
                    }`}
                    aria-label={offer.published === false ? "Опубликовать" : "Снять с публикации"}
                  >
                    {offer.published === false ? "черновик" : "опубликовано"}
                  </button>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/offers/${offer.id}`}
                      className="flex h-8 w-8 items-center justify-center rounded-[8px] text-muted hover:bg-page hover:text-ink"
                      aria-label={`Редактировать ${offer.name}`}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(offer)}
                      className="flex h-8 w-8 items-center justify-center rounded-[8px] text-muted hover:bg-warn-soft hover:text-warn"
                      aria-label={`Удалить ${offer.name}`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  Ничего не найдено. Измените запрос или добавьте предложение.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12px] text-muted">
        {typeLabel("mfo")} и карты в каталоге показываются только в статусе «опубликовано». Черновики
        доступны по прямой ссылке /offer/&lt;slug&gt;.
      </p>
    </div>
  );
}
