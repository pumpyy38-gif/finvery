"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save, ArrowLeft, Trash2 } from "lucide-react";
import type { GettingMethod, Offer, OfferType } from "@/lib/types";

const METHODS: { value: GettingMethod; label: string }[] = [
  { value: "card", label: "На карту" },
  { value: "sbp", label: "По СБП" },
  { value: "account", label: "На счёт" },
  { value: "cash", label: "Наличными" },
];

const TYPES: { value: OfferType; label: string }[] = [
  { value: "mfo", label: "Микрозайм" },
  { value: "debit", label: "Дебетовая карта" },
  { value: "credit", label: "Кредитная карта" },
  { value: "loan", label: "Кредит наличными" },
  { value: "service", label: "Кредитный сервис" },
  { value: "job", label: "Вакансия (HR)" },
];

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted">{hint}</span>}
    </label>
  );
}

const inputClass =
  "mt-1 h-10 w-full rounded-[10px] border border-line bg-white px-2.5 text-[14px] text-ink outline-none focus:border-accent";
const areaClass =
  "mt-1 w-full rounded-[10px] border border-line bg-white px-2.5 py-2 text-[13px] leading-relaxed text-ink outline-none focus:border-accent";

function slugify(value: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "j",
    к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
    х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return value
    .toLowerCase()
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function OfferForm({ initial, isNew }: { initial: Offer; isNew: boolean }) {
  const router = useRouter();
  const [offer, setOffer] = useState<Offer>(initial);
  const [docs, setDocs] = useState(initial.requirements.docs.join(", "));
  const [tags, setTags] = useState(initial.tags.join(", "));
  const [highlights, setHighlights] = useState(initial.highlights.join("\n"));
  const [pros, setPros] = useState(initial.pros.join("\n"));
  const [attention, setAttention] = useState(initial.attention.join("\n"));
  const [about, setAbout] = useState(initial.about);
  const [faqText, setFaqText] = useState(initial.faq.map((f) => `${f.q} | ${f.a}`).join("\n"));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const linkValue = offer.offerUrl ?? "";
  const linkIsBroken = /\/click\/?$/i.test(linkValue.trim()) || (/\/click\//.test(linkValue) && !/\/click\/[0-9a-fA-F]{16,}/.test(linkValue));
  const goUrl = `https://finvery.ru/go/${offer.slug || "slug"}`;

  async function checkLink() {
    if (!linkValue.trim()) {
      setCheckResult({ tone: "bad", text: "Поле пустое — вставь ссылку из кабинета." });
      return;
    }
    setChecking(true);
    setCheckResult(null);
    try {
      const res = await fetch("/api/admin/check-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: linkValue.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; status?: number; location?: string; error?: string };
      if (!res.ok || data.error) {
        setCheckResult({ tone: "bad", text: data.error ?? "не удалось проверить" });
      } else if (data.location) {
        setCheckResult({ tone: "ok", text: `Ответ ${data.status} → ${data.location.slice(0, 90)}` });
      } else if (data.status && data.status < 400) {
        setCheckResult({ tone: "ok", text: `Ответ ${data.status} — ссылка живая, редирект делает сам трекер` });
      } else {
        setCheckResult({ tone: "bad", text: `Ответ ${data.status ?? "—"} — проверь ссылку в кабинете` });
      }
    } catch {
      setCheckResult({ tone: "bad", text: "Сервер не ответил, попробуй ещё раз" });
    } finally {
      setChecking(false);
    }
  }

  async function copyGo() {
    try {
      await navigator.clipboard.writeText(goUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard может быть недоступен */
    }
  }

  function set<K extends keyof Offer>(key: K, value: Offer[K]) {
    setOffer((prev) => ({ ...prev, [key]: value }));
  }

  async function save() {
    setError(null);

    if (!offer.name.trim()) return setError("Укажите название");
    const slug = (offer.slug || slugify(offer.name)).trim();
    if (!slug) return setError("Укажите slug (латиницей)");

    const payload: Offer = {
      ...offer,
      id: offer.id || slug,
      slug,
      logoText: (offer.logoText || offer.name.slice(0, 2)).toUpperCase(),
      about,
      requirements: {
        ...offer.requirements,
        docs: docs.split(",").map((s) => s.trim()).filter(Boolean),
      },
      tags: tags.split(",").map((s) => s.trim()).filter(Boolean),
      highlights: highlights.split("\n").map((s) => s.trim()).filter(Boolean),
      pros: pros.split("\n").map((s) => s.trim()).filter(Boolean),
      attention: attention.split("\n").map((s) => s.trim()).filter(Boolean),
      faq: faqText
        .split("\n")
        .map((line) => line.split("|"))
        .filter((parts) => parts.length >= 2)
        .map((parts) => ({ q: parts[0].trim(), a: parts.slice(1).join("|").trim() })),
      updatedAt: offer.updatedAt || new Date().toISOString().slice(0, 10),
    };

    if (!payload.offerUrl.trim()) {
      payload.offerUrl = `https://partner.finvery.ru/click/${payload.slug}?utm_source=finvery&utm_medium=cpc&utm_campaign=zajmy&utm_content=${payload.slug}`;
    }

    setSaving(true);
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", offer: payload }),
    });
    setSaving(false);

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Ошибка сохранения");
      return;
    }

    router.push("/admin/offers");
    router.refresh();
  }

  async function remove() {
    if (!confirm(`Удалить «${offer.name}»?`)) return;
    await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id: offer.id }),
    });
    router.push("/admin/offers");
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/offers" className="inline-flex items-center gap-1 text-[12px] font-medium text-muted hover:text-accent">
            <ArrowLeft size={13} aria-hidden="true" />
            К списку
          </Link>
          <h1 className="mt-1 text-[24px] font-extrabold">
            {isNew ? "Новое предложение" : `Редактирование: ${initial.name}`}
          </h1>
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

      {error && (
        <p className="mt-3 rounded-[12px] bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>
      )}

      <div className="mt-4 space-y-4">
        <section className="card border-2 border-accent/40 p-4">
          <h2 className="text-[15px] font-bold">Кнопка на сайте</h2>
          <p className="mt-1 text-[12px] text-muted">
            Сюда вставляется трекинговая ссылка из кабинета. Одна и та же ссылка работает для всех кнопок этого
            оффера: на главной, в подборках и в карточке — переход идёт через /go/.
          </p>
          <div className="mt-3">
            <Field
              label="Ссылка для кнопки (трекинговая)"
              hint="Полный адрес вида https://order.zaim-srochno24.ru/click/<32 символа>. Если оставить пустым — подставится заглушка."
            >
              <input
                className={`${inputClass} font-mono text-[12px]`}
                value={linkValue}
                onChange={(e) => {
                  set("offerUrl", e.target.value);
                  setCheckResult(null);
                }}
                placeholder="https://order.zaim-srochno24.ru/click/…"
              />
            </Field>
          </div>
          {linkIsBroken && (
            <p className="mt-2 rounded-[10px] bg-warn-soft px-3 py-2 text-[12px] text-warn">
              Ссылка обрезана: нет хэша после /click/. Скопируй её из кабинета целиком, иначе переход не засчитается.
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={checkLink} disabled={checking} className="btn btn-ghost btn-sm disabled:opacity-60">
              {checking ? "Проверяю…" : "Проверить ссылку"}
            </button>
            <span className="text-[12px] text-muted">Кнопка на сайте:</span>
            <code className="rounded-[8px] bg-line/40 px-2 py-1 font-mono text-[12px] text-ink">{goUrl}</code>
            <button type="button" onClick={copyGo} className="btn btn-ghost btn-sm">
              {copied ? "Скопировано" : "Скопировать"}
            </button>
            <a href={goUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
              Открыть
            </a>
          </div>
          {checkResult && (
            <p
              className={`mt-2 rounded-[10px] px-3 py-2 text-[12px] ${
                checkResult.tone === "ok" ? "bg-success-soft text-success" : "bg-warn-soft text-warn"
              }`}
            >
              {checkResult.text}
            </p>
          )}
        </section>

        <section className="card p-4">
          <h2 className="text-[15px] font-bold">Основное</h2>
          <div className="mt-3 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Название *">
              <input
                className={inputClass}
                value={offer.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setOffer((prev) => ({
                    ...prev,
                    name,
                    slug: isNew && (!prev.slug || prev.slug === slugify(prev.name)) ? slugify(name) : prev.slug,
                  }));
                }}
              />
            </Field>
            <Field label="Slug (латиница, в URL)" hint="Например: finbox → /offer/finbox">
              <input className={inputClass} value={offer.slug} onChange={(e) => set("slug", slugify(e.target.value))} />
            </Field>
            <Field label="Юридическое лицо">
              <input className={inputClass} value={offer.legalName} onChange={(e) => set("legalName", e.target.value)} />
            </Field>
            <Field label="ИНН">
              <input className={inputClass} value={offer.inn} onChange={(e) => set("inn", e.target.value)} />
            </Field>
            <Field label="Реестр / лицензия ЦБ">
              <input className={inputClass} value={offer.regNumber} onChange={(e) => set("regNumber", e.target.value)} />
            </Field>
            <Field label="Тип">
              <select className={inputClass} value={offer.type} onChange={(e) => set("type", e.target.value as OfferType)}>
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Буквы логотипа (2 символа)">
              <input
                className={inputClass}
                maxLength={3}
                value={offer.logoText}
                onChange={(e) => set("logoText", e.target.value.toUpperCase())}
              />
            </Field>
            <Field label="Цвет логотипа">
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={offer.logoColor}
                  onChange={(e) => set("logoColor", e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-[10px] border border-line"
                  aria-label="Цвет логотипа"
                />
                <input className={inputClass.replace("mt-1", "mt-0")} value={offer.logoColor} onChange={(e) => set("logoColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Логотип бренда" hint="Путь вида /brand/offers/finmoll.png или внешний URL. Пусто — будут инициалы.">
              <input
                className={inputClass}
                value={offer.logoUrl ?? ""}
                onChange={(e) => set("logoUrl", e.target.value)}
                placeholder="/brand/offers/…"
              />
            </Field>
            <Field label="Короткий слоган">
              <input className={inputClass} value={offer.tagline} onChange={(e) => set("tagline", e.target.value)} />
            </Field>
            <Field label="Дата обновления">
              <input type="date" className={inputClass} value={offer.updatedAt.slice(0, 10)} onChange={(e) => set("updatedAt", e.target.value)} />
            </Field>
          </div>
        </section>

        <section className="card p-4">
          <h2 className="text-[15px] font-bold">Условия</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Field label="Сумма от, ₽">
              <input type="number" className={inputClass} value={offer.amountMin} onChange={(e) => set("amountMin", Number(e.target.value))} />
            </Field>
            <Field label="Сумма до, ₽">
              <input type="number" className={inputClass} value={offer.amountMax} onChange={(e) => set("amountMax", Number(e.target.value))} />
            </Field>
            <Field label="Срок от, дн.">
              <input type="number" className={inputClass} value={offer.termMin} onChange={(e) => set("termMin", Number(e.target.value))} />
            </Field>
            <Field label="Срок до, дн.">
              <input type="number" className={inputClass} value={offer.termMax} onChange={(e) => set("termMax", Number(e.target.value))} />
            </Field>
            <Field label="Ставка от, % в день">
              <input type="number" step="0.01" className={inputClass} value={offer.rateDayMin} onChange={(e) => set("rateDayMin", Number(e.target.value))} />
            </Field>
            <Field label="Ставка до, % в день">
              <input type="number" step="0.01" className={inputClass} value={offer.rateDayMax} onChange={(e) => set("rateDayMax", Number(e.target.value))} />
            </Field>
            <Field label="Ставка для расчёта, % в день" hint="По ней считается переплата в карточке">
              <input type="number" step="0.01" className={inputClass} value={offer.rateDayCalc} onChange={(e) => set("rateDayCalc", Number(e.target.value))} />
            </Field>
            <Field label="ПСК от, % годовых">
              <input type="number" step="0.1" className={inputClass} value={offer.pskMin} onChange={(e) => set("pskMin", Number(e.target.value))} />
            </Field>
            <Field label="ПСК до, % годовых">
              <input type="number" step="0.1" className={inputClass} value={offer.pskMax} onChange={(e) => set("pskMax", Number(e.target.value))} />
            </Field>
            <Field label="Возраст от">
              <input type="number" className={inputClass} value={offer.requirements.ageMin} onChange={(e) => set("requirements", { ...offer.requirements, ageMin: Number(e.target.value) })} />
            </Field>
            <Field label="Возраст до">
              <input type="number" className={inputClass} value={offer.requirements.ageMax} onChange={(e) => set("requirements", { ...offer.requirements, ageMax: Number(e.target.value) })} />
            </Field>
            <Field label="Оценка (0–5)">
              <input
                type="number"
                step="0.1"
                min={0}
                max={5}
                className={inputClass}
                value={offer.rating ?? ""}
                onChange={(e) => set("rating", e.target.value === "" ? null : Number(e.target.value))}
              />
            </Field>
            <Field label="Количество отзывов">
              <input type="number" className={inputClass} value={offer.reviewsCount} onChange={(e) => set("reviewsCount", Number(e.target.value))} />
            </Field>
            <Field label="Уровень одобрения">
              <select className={inputClass} value={offer.approvalLevel} onChange={(e) => set("approvalLevel", e.target.value as Offer["approvalLevel"]) }>
                <option value="high">Часто одобряют</option>
                <option value="medium">Средние шансы</option>
                <option value="low">Строгие требования</option>
              </select>
            </Field>
            <Field label="Кредитная история (текст требования)">
              <input
                className={inputClass}
                value={offer.requirements.creditHistory}
                onChange={(e) => set("requirements", { ...offer.requirements, creditHistory: e.target.value })}
              />
            </Field>
          </div>

          <div className="mt-3 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Документы (через запятую)">
              <input className={inputClass} value={docs} onChange={(e) => setDocs(e.target.value)} />
            </Field>
            <Field label="Теги (через запятую)" hint="bez-procentov, pervyj-zajm, po-pasportu, na-kartu, sbp, plohaya-ki, srochno, vysokoe-odobrenie">
              <input className={inputClass} value={tags} onChange={(e) => setTags(e.target.value)} />
            </Field>
          </div>

          <div className="mt-3 flex flex-wrap gap-4">
            {METHODS.map((m) => (
              <label key={m.value} className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
                <input
                  type="checkbox"
                  checked={offer.gettingMethods.includes(m.value)}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...offer.gettingMethods, m.value]
                      : offer.gettingMethods.filter((x) => x !== m.value);
                    set("gettingMethods", next);
                  }}
                  className="h-4 w-4 accent-accent"
                />
                {m.label}
              </label>
            ))}
            <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
              <input type="checkbox" checked={offer.firstLoanFree} onChange={(e) => set("firstLoanFree", e.target.checked)} className="h-4 w-4 accent-accent" />
              0% на первый займ
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
              <input type="checkbox" checked={offer.published !== false} onChange={(e) => set("published", e.target.checked)} className="h-4 w-4 accent-accent" />
              Опубликовано
            </label>
          </div>
        </section>

        <section className="card p-4">
          <h2 className="text-[15px] font-bold">Тексты</h2>
          <div className="mt-3 grid gap-3">
            <Field label="Плюсы (по одному в строке)">
              <textarea rows={3} className={areaClass} value={pros} onChange={(e) => setPros(e.target.value)} />
            </Field>
            <Field label="На что обратить внимание (по одному в строке)">
              <textarea rows={2} className={areaClass} value={attention} onChange={(e) => setAttention(e.target.value)} />
            </Field>
            <Field label="Преимущества для карточки (по одному в строке)">
              <textarea rows={3} className={areaClass} value={highlights} onChange={(e) => setHighlights(e.target.value)} />
            </Field>
            <Field label="Описание на странице оффера">
              <textarea rows={4} className={areaClass} value={about} onChange={(e) => setAbout(e.target.value)} />
            </Field>
            <Field label="FAQ (вопрос | ответ, по одному в строке)">
              <textarea rows={4} className={areaClass} value={faqText} onChange={(e) => setFaqText(e.target.value)} />
            </Field>
          </div>
        </section>

        <div className="flex justify-end pb-6">
          <button type="button" onClick={save} disabled={saving} className="btn btn-primary disabled:opacity-60">
            <Save size={16} aria-hidden="true" />
            {saving ? "Сохраняю…" : "Сохранить предложение"}
          </button>
        </div>
      </div>
    </div>
  );
}