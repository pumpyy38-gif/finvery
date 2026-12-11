"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save, ArrowLeft, Trash2, Plus } from "lucide-react";
import type { Article } from "@/lib/types";

const input =
  "mt-1 h-10 w-full rounded-[10px] border border-line bg-white px-2.5 text-[14px] text-ink outline-none focus:border-accent";
const area =
  "mt-1 w-full rounded-[10px] border border-line bg-white px-2.5 py-2 text-[13px] leading-relaxed text-ink outline-none focus:border-accent";

export function ArticleForm({ initial, isNew }: { initial: Article; isNew: boolean }) {
  const router = useRouter();
  const [a, setA] = useState<Article>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!a.title.trim() || !a.slug.trim()) {
      setError("Нужны заголовок и slug");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/admin/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", article: a }),
    });
    setSaving(false);
    if (!res.ok) {
      setError("Не удалось сохранить");
      return;
    }
    router.push("/admin/articles");
    router.refresh();
  }

  async function remove() {
    if (!confirm(`Удалить статью «${a.title}»?`)) return;
    await fetch("/api/admin/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", slug: a.slug }),
    });
    router.push("/admin/articles");
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/articles" className="inline-flex items-center gap-1 text-[12px] font-medium text-muted hover:text-accent">
            <ArrowLeft size={13} aria-hidden="true" />
            К статьям
          </Link>
          <h1 className="mt-1 text-[24px] font-extrabold">{isNew ? "Новая статья" : "Редактирование статьи"}</h1>
        </div>
        <div className="flex gap-2">
          {!isNew && (
            <button type="button" onClick={remove} className="btn btn-ghost btn-sm text-danger">
              <Trash2 size={15} aria-hidden="true" />
              Удалить
            </button>
          )}
          <button type="button" onClick={save} disabled={saving} className="btn btn-primary btn-sm disabled:opacity-60">
            <Save size={15} aria-hidden="true" />
            {saving ? "Сохраняю…" : "Сохранить"}
          </button>
        </div>
      </div>

      {error && <p className="mt-3 rounded-[12px] bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}

      <div className="card mt-4 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-[12px] font-medium text-ink">Заголовок</span>
            <input className={input} value={a.title} onChange={(e) => setA({ ...a, title: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-[12px] font-medium text-ink">Slug</span>
            <input className={input} value={a.slug} onChange={(e) => setA({ ...a, slug: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-[12px] font-medium text-ink">Категория</span>
            <input className={input} value={a.category} onChange={(e) => setA({ ...a, category: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-[12px] font-medium text-ink">Дата</span>
            <input type="date" className={input} value={a.date.slice(0, 10)} onChange={(e) => setA({ ...a, date: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-[12px] font-medium text-ink">Автор</span>
            <input className={input} value={a.author} onChange={(e) => setA({ ...a, author: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-[12px] font-medium text-ink">Время чтения, мин</span>
            <input type="number" className={input} value={a.readingTime} onChange={(e) => setA({ ...a, readingTime: Number(e.target.value) })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-[12px] font-medium text-ink">Краткое описание</span>
            <input className={input} value={a.description} onChange={(e) => setA({ ...a, description: e.target.value })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-[12px] font-medium text-ink">Текст статьи (HTML: h2, p, ul, li, table)</span>
            <textarea rows={18} className={area} value={a.content} onChange={(e) => setA({ ...a, content: e.target.value })} />
          </label>
        </div>
      </div>

      <div className="mt-4">
        <Link href="/admin/articles/new" className="btn btn-secondary btn-sm">
          <Plus size={15} aria-hidden="true" />
          Ещё одна статья
        </Link>
      </div>
    </div>
  );
}
