import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ShieldCheck, Clock, RefreshCw, AlertTriangle } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { StickyOfferCta } from "@/components/StickyOfferCta";
import { FaqList } from "@/components/FaqList";
import { OfferCalculator } from "@/components/OfferCalculator";
import { OfferCard } from "@/components/OfferCard";
import { ReviewForm } from "@/components/ReviewForm";
import { getArticles, getOffers, getOfferBySlug, getReviews, reviewStats } from "@/lib/db";
import {
  approvalLabel,
  getMetrics,
  methodLabel,
  percent,
  pskText,
  reviewsWord,
  rub,
  typeLabel,
  updatedText,
} from "@/lib/format";
import { DEMO_NOTE } from "@/lib/copy";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const offer = getOfferBySlug(slug);
  if (!offer) return {};
  return {
    title: `${offer.name} — условия, переплата и отзывы 2026`,
    description: `${offer.tagline}. ${offer.name}: до ${rub(offer.amountMax)} на срок ${offer.termMin}–${offer.termMax} дней, ПСК ${pskText(offer)}. Реестр Банка России ${offer.regNumber}.`,
    alternates: { canonical: `/offer/${offer.slug}` },
    openGraph: {
      title: `${offer.name} — условия и расчёт переплаты`,
      description: offer.tagline,
      url: `/offer/${offer.slug}`,
    },
  };
}

const CHECKLIST = [
  {
    q: "Паспорт и карта оформлены на вас",
    a: "Перевод возможен только на карту, принадлежащую заёмщику. Номер телефона в банке должен совпадать с номером в заявке — иначе перевод не пройдёт или придёт отказ.",
  },
  {
    q: "Указывайте реальные данные",
    a: "Опечатки в фамилии или дате рождения приводят к автоматическому отказу. Скоринг сверяет данные с бюро кредитных историй, и расхождения трактует не в вашу пользу.",
  },
  {
    q: "Не больше двух заявок в сутки",
    a: "Каждый запрос фиксируется в кредитной истории. Серия заявок подряд выглядит как попытка набрать долгов и снижает шанс одобрения в следующие 30 дней.",
  },
  {
    q: "Закройте мелкие просрочки до подачи",
    a: "Текущая просрочка — почти гарантированный отказ. Если долг небольшой, погасите его заранее и возьмите справку об отсутствии задолженности.",
  },
  {
    q: "Проверьте кредитную историю",
    a: "Два отчёта в год бесплатны в каждом бюро. Ошибочные записи исправляются до 30 дней, поэтому проверять историю лучше заранее, а не после отказа.",
  },
];

export default async function OfferPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const offer = getOfferBySlug(slug);
  if (!offer) notFound();

  const metrics = getMetrics(offer);
  const review = getArticles().find((a) => a.slug === offer.slug);
  const userReviews = getReviews({ offerSlug: offer.slug, status: "published" });
  const userStats = reviewStats(offer.slug);
  const erid = /[?&]erid=([^&]+)/.exec(offer.offerUrl)?.[1] ?? "";
  // Похожие: тот же тип, без того же бренда, сначала — с пересекающимися суммами
  const overlap = (o: { amountMin: number; amountMax: number }) =>
    Math.max(0, Math.min(o.amountMax, offer.amountMax) - Math.max(o.amountMin, offer.amountMin));
  const similar = getOffers()
    .filter((o) => o.type === offer.type && o.id !== offer.id)
    .filter((o) => !(o.name.toLowerCase().split(" ")[0] === offer.name.toLowerCase().split(" ")[0]))
    .sort((a, b) => overlap(b) - overlap(a) || (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 3);

  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "FinancialProduct",
    name: offer.name,
    description: offer.about,
    url: `https://finvery.ru/offer/${offer.slug}`,
    ...(userStats.count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: userStats.avg,
            reviewCount: userStats.count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    provider: {
      "@type": "Organization",
      name: offer.legalName,
      identifier: offer.inn,
    },
    ...(offer.rating !== null
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: offer.rating,
            reviewCount: offer.reviewsCount,
            bestRating: 5,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "RUB",
      description: offer.tagline,
    },
  };

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs
            items={[
              { href: "/", label: "Главная" },
              {
                href: offer.type === "mfo" ? "/zajmy" : offer.type === "debit" ? "/karty/debetovye" : offer.type === "credit" ? "/karty/kreditnye" : "/kreditnye-servisy",
                label: typeLabel(offer.type),
              },
              { label: offer.name },
            ]}
          />
        </div>
      </div>

      <div className="container-fv py-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-start gap-4">
              <span
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[16px] border border-line bg-white"
              >
                {offer.logoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={offer.logoUrl} alt="" className="h-full w-full object-contain p-1" />
                ) : (
                  <span
                    className="flex h-full w-full items-center justify-center text-[22px] font-extrabold text-white"
                    style={{ backgroundColor: offer.logoColor }}
                  >
                    {offer.logoText}
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge bg-page text-muted">{typeLabel(offer.type)}</span>
                  <span className="badge bg-[#FFF3E0] text-[#B25E00]">Реклама</span>
                  {offer.firstLoanFree && (
                    <span className="badge bg-accent-soft text-accent">0% на первый займ</span>
                  )}
                </div>
                <h1 className="mt-2 text-[28px] leading-tight sm:text-[34px]">{offer.name}</h1>
                <p className="mt-1 text-[14px] text-muted">{offer.legalName}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
                  {offer.rating !== null && (
                    <span className="inline-flex items-center gap-1">
                      <Star size={14} className="fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
                      <span className="num font-semibold text-ink">{offer.rating.toFixed(1)}</span>
                      <span>· {reviewsWord(offer.reviewsCount)}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck size={14} className="text-success" aria-hidden="true" />
                    {offer.regNumber}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RefreshCw size={13} aria-hidden="true" />
                    Данные на {updatedText(offer.updatedAt)}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-4 max-w-[680px] text-[15px] leading-relaxed text-muted">{offer.tagline}</p>

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-[20px] border border-line bg-white p-4">
              {metrics.map((m) => (
                <div key={m.label}>
                  <p className="num font-display text-[20px] font-extrabold leading-none tracking-tight text-ink sm:text-[24px]">
                    {m.value}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-tight text-muted sm:text-[12px]">{m.label}</p>
                </div>
              ))}
            </div>

            <ul className="mt-4 space-y-2">
              {offer.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-[14px] text-ink">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {h}
                </li>
              ))}
            </ul>

            <p className="mt-4 flex items-start gap-2 rounded-[14px] bg-warn-soft p-3 text-[12px] leading-relaxed text-warn">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {approvalLabel(offer.approvalLevel)}. Одобрение не гарантировано, решение принимает
              кредитор на основе своей модели скоринга.
            </p>
          </div>

          <div className="lg:sticky lg:top-[84px] lg:self-start">
            <OfferCalculator offer={offer} />
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            {offer.type !== "mfo" && offer.type !== "job" && (
              <section>
                <h2 className="text-[24px] font-extrabold sm:text-[28px]">Об организации</h2>
                <p className="mt-3 max-w-[720px] text-[15px] leading-relaxed text-[#222a3d]">{offer.about}</p>
              </section>
            )}

            <section className={offer.type === "mfo" || offer.type === "job" ? undefined : "mt-8"}>
              <h2 className="text-[24px] font-extrabold sm:text-[28px]">Условия</h2>
              <div className="mt-3 overflow-hidden rounded-[20px] border border-line bg-white">
                <table className="w-full text-[14px]">
                  <caption className="sr-only">Условия предложения {offer.name}</caption>
                  <tbody className="divide-y divide-line">
                    {[
                      {
                        k: "Сумма",
                        v:
                          offer.type === "mfo"
                            ? `${rub(offer.amountMin)} — ${rub(offer.amountMax)}`
                            : offer.type === "service" || offer.type === "job"
                              ? "—"
                              : `до ${rub(offer.amountMax)}`,
                      },
                      {
                        k: "Срок",
                        v:
                          offer.type === "mfo"
                            ? `${offer.termMin}–${offer.termMax} дней`
                            : offer.type === "credit"
                              ? `льготный период ${offer.cardTerms?.grace ?? "55 дней"}`
                              : offer.type === "loan"
                                ? `до ${offer.loanMeta?.termMonthsMax ?? 60} месяцев`
                                : offer.type === "job"
                                  ? offer.jobMeta?.employment || "по договорённости"
                                  : "бессрочно",
                      },
                      {
                        k: "Ставка",
                        v:
                          offer.type === "mfo"
                            ? `${percent(offer.rateDayMin)}–${percent(offer.rateDayMax)} в день`
                            : offer.type === "loan"
                              ? offer.loanMeta?.rateAnnual
                                ? `от ${percent(offer.loanMeta.rateAnnual)} годовых`
                                : "по расчёту банка"
                              : offer.type === "job"
                                ? offer.jobMeta?.income ?? "по договорённости"
                                : offer.cardTerms?.rateText ?? "0% годовых",
                      },
                      { k: "ПСК", v: offer.type === "job" ? "—" : offer.type === "loan" ? "на сайте банка" : pskText(offer) },
                      { k: "Способ получения", v: offer.type === "job" ? "—" : offer.gettingMethods.map(methodLabel).join(", ") },
                      { k: "Возраст", v: `${offer.requirements.ageMin}–${offer.requirements.ageMax} лет` },
                      { k: "Документы", v: offer.requirements.docs.join(", ") },
                      { k: "Кредитная история", v: offer.requirements.creditHistory },
                      ...(offer.regNumber ? [{ k: "Реестр Банка России", v: offer.regNumber }] : []),
                      ...(offer.inn ? [{ k: "ИНН", v: offer.inn }] : []),
                      { k: "Данные обновлены", v: updatedText(offer.updatedAt) },
                    ].map((row) => (
                      <tr key={row.k}>
                        <th scope="row" className="w-[42%] px-4 py-3 text-left font-medium text-muted">
                          {row.k}
                        </th>
                        <td className="px-4 py-3 font-medium text-ink">{row.v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                ПСК указана в процентах годовых. Условия могут отличаться от актуальных на сайте
                кредитора — проверяйте их в договоре до подписания.
              </p>
            </section>

            <section className="mt-8">
              <h2 className="text-[24px] font-extrabold sm:text-[28px]">Плюсы и на что обратить внимание</h2>
              <div className="mt-3 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-[16px] border border-line bg-white p-4">
                  <h3 className="text-[15px] font-bold text-success">Что хорошо</h3>
                  <ul className="mt-2 space-y-2">
                    {offer.pros.map((p) => (
                      <li key={p} className="text-[13px] leading-relaxed text-muted">
                        + {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[16px] border border-line bg-white p-4">
                  <h3 className="text-[15px] font-bold text-warn">На что обратить внимание</h3>
                  <ul className="mt-2 space-y-2">
                    {offer.attention.map((p) => (
                      <li key={p} className="text-[13px] leading-relaxed text-muted">
                        — {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h2 className="text-[24px] font-extrabold sm:text-[28px]">Чек-лист перед подачей заявки</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                Пять пунктов, которые чаще всего решают исход заявки. Разверните, чтобы прочитать
                подробности.
              </p>
              <div className="mt-3 divide-y divide-line overflow-hidden rounded-[20px] border border-line bg-white">
                {CHECKLIST.map((item) => (
                  <details key={item.q} className="group px-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[14px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <span
                        aria-hidden="true"
                        className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-page text-muted transition-transform group-open:rotate-45"
                      >
                        <span className="absolute h-[1.5px] w-3 rounded bg-current" />
                        <span className="absolute h-3 w-[1.5px] rounded bg-current group-open:opacity-0" />
                      </span>
                    </summary>
                    <p className="pb-4 text-[13px] leading-relaxed text-muted">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className="mt-8 rounded-[20px] border border-line bg-white p-5">
              <h2 className="text-[22px] font-extrabold">Что делать при отказе</h2>
              <ol className="mt-3 space-y-2.5">
                {[
                  "Подождите 30 дней: повторная заявка сразу после отказа почти наверняка снова получит отказ.",
                  "Снизьте кредитную нагрузку: закройте мелкие долги и откажитесь от лишних кредитных лимитов.",
                  "Проверьте кредитную историю и исправьте ошибки: два бесплатных отчёта в год доступны каждому.",
                  "Подайте заявку в компанию с мягким скорингом и на меньшую сумму — например, 5 000–10 000 ₽.",
                  "Если отказов несколько, попробуйте сначала закрыть небольшой займ в другой компании, чтобы создать положительную запись.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-3 text-[14px] leading-relaxed text-[#222a3d]">
                    <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[12px] font-bold text-accent">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <Link href="/stati/otkaz-chto-delat" className="mt-4 inline-block text-[13px] font-semibold text-accent hover:underline">
                Подробный разбор причин отказа
              </Link>
            </section>

            <section className="mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[24px] font-extrabold sm:text-[28px]">Отзывы</h2>
                {userStats.count > 0 && (
                  <p className="text-[13px] text-muted">
                    {userStats.count} {userStats.count === 1 ? "отзыв" : userStats.count < 5 ? "отзыва" : "отзывов"}
                    {" · средняя оценка "}
                    <span className="font-semibold text-ink">{userStats.avg} из 5</span>
                  </p>
                )}
              </div>

              {userReviews.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {userReviews.map((r) => (
                    <article key={r.id} className="rounded-[16px] border border-line bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[14px] font-semibold text-ink">{r.author}</p>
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
                            {new Date(r.createdAt).toLocaleDateString("ru-RU")}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 text-[14px] leading-relaxed text-muted">{r.text}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-[16px] border border-line bg-page p-4 text-[13px] leading-relaxed text-muted">
                  Отзывов об этой компании пока нет — мы не публикуем выдуманные оценки. Если вы брали здесь займ,
                  расскажите, как всё прошло: это поможет другим.
                </p>
              )}

              <div className="mt-3">
                <ReviewForm offerSlug={offer.slug} offerName={offer.name} />
              </div>

              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                Отзывы оставляют посетители, мы проверяем их вручную и удаляем оскорбления и персональные данные.
                Оценки не влияют на порядок компаний в каталоге.
              </p>
            </section>

            <FaqList items={offer.faq} withSchema />
          </div>

          <aside className="space-y-3">
            <div className="rounded-[20px] border border-line bg-white p-4">
              <h2 className="text-[15px] font-bold">Требования</h2>
              <ul className="mt-2 space-y-1.5 text-[13px] text-muted">
                <li>Возраст от {offer.requirements.ageMin} до {offer.requirements.ageMax} лет</li>
                <li>Гражданство РФ, регистрация в регионе присутствия</li>
                {offer.requirements.docs.map((doc) => (
                  <li key={doc}>{doc}</li>
                ))}
              </ul>
              <p className="mt-3 border-t border-line pt-3 text-[12px] leading-relaxed text-muted">
                {offer.requirements.creditHistory}
              </p>
            </div>

            <div className="rounded-[20px] border border-line bg-white p-4">
              <h2 className="text-[15px] font-bold">Способы получения</h2>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {offer.gettingMethods.map((m) => (
                  <li key={m} className="badge bg-page text-ink">
                    {methodLabel(m)}
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-relaxed text-muted">
                <Clock size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                Среднее время зачисления — от 2 минут по СБП, до 30 минут на карту другого банка.
              </p>
            </div>

            <div className="rounded-[20px] border border-line bg-white p-4">
              <h2 className="text-[15px] font-bold">Юридическая информация</h2>
              <dl className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-muted">
                <div>
                  <dt className="text-[11px] uppercase tracking-wide">Кредитор</dt>
                  <dd className="text-ink">{offer.legalName}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide">ИНН</dt>
                  <dd className="text-ink">{offer.inn}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide">Реестр ЦБ</dt>
                  <dd className="text-ink">{offer.regNumber}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide">18+</dt>
                  <dd>Услуга доступна только совершеннолетним</dd>
                </div>
                {erid && (
                  <div>
                    <dt className="text-[11px] uppercase tracking-wide">Токен рекламы (erid)</dt>
                    <dd className="break-all text-ink">{erid}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-[20px] bg-page p-4 text-[12px] leading-relaxed text-muted">
              {DEMO_NOTE}
            </div>
          </aside>
        </div>

        {review && (
          <section className="mt-12 rounded-[20px] border border-line bg-surface p-5">
            <h2 className="text-[22px] font-extrabold sm:text-[24px]">Разбор: сколько стоит и что проверить</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Подробно разобрали условия {offer.name}: расчёт переплаты, кому подходит, что смотреть в договоре и какие
              документы нужны.
            </p>
            <Link href={`/stati/${review.slug}`} className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-accent hover:underline">
              Читать разбор «{review.title}» →
            </Link>
          </section>
        )}

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-[24px] font-extrabold sm:text-[28px]">Похожие предложения</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                Если условия не подошли — эти компании выдают на похожие суммы и сроки.
              </p>
            </div>
            <Link href={offer.type === "mfo" ? "/zajmy" : "/karty/debetovye"} className="text-[13px] font-semibold text-accent hover:underline">
              Смотреть все
            </Link>
          </div>
          <div className="mt-3 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <OfferCard key={item.id} offer={item} amount={15000} term={21} isFirstLoan />
            ))}
          </div>
        </section>
      </div>

      {offer.type === "mfo" && (
        <StickyOfferCta
          id={offer.id}
          name={offer.name}
          amountLabel={`${offer.amountMax.toLocaleString("ru-RU")} ₽`}
        />
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
    </>
  );
}
