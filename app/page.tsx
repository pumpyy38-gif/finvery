import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Calculator as CalculatorIcon,
  Sparkles,
  Wallet,
  CreditCard,
  Landmark,
  Briefcase,
  ClipboardCheck,
  Clock,
  RefreshCw,
  Star,
} from "lucide-react";
import { Calculator } from "@/components/Calculator";
import { OfferCard } from "@/components/OfferCard";
import { getArticles, getOffers } from "@/lib/db";
import { APPROVAL_RANK } from "@/lib/filter";
import { featuredRank } from "@/lib/featured";
import { approvedCountText } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Займы онлайн на карту 2026 — подбор МФО с расчётом переплаты",
  description:
    "Займы онлайн на карту и банковские карты в одном сравнении: переплата в рублях, ставка в день, ПСК и шанс одобрения. Калькулятор на первом экране, реестр ЦБ, 18+.",
  alternates: { canonical: "/" },
};

const TOP_SIZE = 6;

const STEPS = [
  {
    icon: CalculatorIcon,
    title: "Укажите сумму и срок",
    text: "Калькулятор сразу показывает переплату в рублях и сумму к возврату — без скрытых комиссий в мелком шрифте.",
  },
  {
    icon: Sparkles,
    title: "Проверьте шансы",
    text: "Шесть вопросов о доходе, занятости и истории — и вы увидите, какие предложения подходят именно вам.",
  },
  {
    icon: ClipboardCheck,
    title: "Подайте одну заявку",
    text: "Сравните до трёх предложений, выберите лучшее и перейдите на сайт кредитора. Решение принимает МФО.",
  },
];

const CATALOG = [
  {
    href: "/zajmy",
    icon: Wallet,
    title: "Микрозаймы",
    text: "8 МФО, суммы до 100 000 ₽, срок от 5 дней",
    color: "bg-accent-soft text-accent",
  },
  {
    href: "/karty/debetovye",
    icon: CreditCard,
    title: "Дебетовые карты",
    text: "Кэшбэк до 10%, бесплатное обслуживание",
    color: "bg-success-soft text-success",
  },
  {
    href: "/karty/kreditnye",
    icon: Landmark,
    title: "Кредитные карты",
    text: "Льготный период до 120 дней, лимит до 300 000 ₽",
    color: "bg-warn-soft text-warn",
  },
  {
    href: "/kredity",
    icon: Landmark,
    title: "Кредиты наличными",
    text: "Суммы до 5 млн ₽, срок до 7 лет, ставка от 4,9%",
    color: "bg-accent-soft text-accent",
  },
  {
    href: "/rabota",
    icon: Briefcase,
    title: "Работа",
    text: "Курьеры, склад, продажи — оформление онлайн",
    color: "bg-success-soft text-success",
  },
  {
    href: "/kreditnye-servisy",
    icon: ShieldCheck,
    title: "Кредитные сервисы",
    text: "Проверка истории, рейтинг и мониторинг",
    color: "bg-page text-ink",
  },
];

export default function HomePage() {
  const offers = getOffers();
  const articles = getArticles();
  const TOP_OFFERS = [...offers]
    .filter((o) => o.type === "mfo")
    .sort(
      (a, b) =>
        featuredRank(a) - featuredRank(b) ||
        APPROVAL_RANK[a.approvalLevel] - APPROVAL_RANK[b.approvalLevel] ||
        (b.rating ?? 0) - (a.rating ?? 0),
    )
    .slice(0, TOP_SIZE);

  return (
    <>
      <section className="hero-glow relative overflow-hidden bg-dark text-white">
        <div className="container-fv relative grid gap-8 py-10 md:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-16">
          <div className="fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[12px] font-medium text-white/80">
              <ShieldCheck size={14} aria-hidden="true" className="text-[#A5B4FC]" />
              Все кредиторы — в реестре Банка России
            </p>
            <h1 className="mt-5 text-[32px] leading-[1.08] sm:text-[42px] lg:text-[52px]">
              Подберите займ за 60&nbsp;секунд — и увидьте переплату до заявки
            </h1>
            <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-white/70 sm:text-[17px]">
              Без «одобрим всем». Считаем, сколько вы вернёте, показываем шанс по вашему профилю
              и предлагаем только те предложения, которые вам подходят.
            </p>

            <ul className="mt-6 space-y-2.5">
              {[
                "Переплата в рублях, а не «от 0,8% в день»",
                "Шанс одобрения по вашим ответам — до подачи заявки",
                "Сравнение до трёх предложений в одной таблице",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14px] text-white/85 sm:text-[15px]">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#8CE0BE]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-white/55">
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw size={13} aria-hidden="true" /> Данные обновлены 10.12.2026
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} aria-hidden="true" /> Средняя заявка — 3 минуты
              </span>
              <span>18+</span>
            </div>
          </div>

          <div className="fade-up lg:pl-2">
            <Calculator />
          </div>
        </div>
      </section>

      <section aria-label="Ключевые показатели" className="border-b border-line bg-white">
        <div className="container-fv grid grid-cols-2 gap-6 py-5 md:grid-cols-4">
          {[
            { value: `${offers.length}`, label: "предложений в базе" },
            { value: "8", label: "МФО с реестром ЦБ" },
            { value: "2 000+", label: "отзывов в выборке" },
            { value: "0 ₽", label: "стоимость подбора" },
          ].map((item) => (
            <div key={item.label}>
              <p className="num font-display text-[24px] font-extrabold leading-none text-ink">{item.value}</p>
              <p className="mt-1 text-[12px] leading-tight text-muted">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-fv py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[26px] sm:text-[32px]">Предложения с высоким шансом одобрения</h2>
            <p className="mt-2 max-w-[560px] text-[14px] text-muted sm:text-[15px]">
              Сортировка по доле одобрений и рейтингу. Переплата рассчитана для 15 000 ₽ на 21 день.
            </p>
          </div>
          <Link href="/zajmy" className="btn btn-secondary btn-sm">
            Все займы
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <p className="mt-4 text-[12px] font-medium uppercase tracking-wide text-muted">
          Реклама · партнёрские предложения
        </p>

        <div className="mt-3 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {TOP_OFFERS.map((offer) => (
            <OfferCard key={offer.id} offer={offer} amount={15000} term={21} isFirstLoan />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] leading-snug text-muted">
            {approvedCountText()} Указанные условия могут отличаться от актуальных — проверяйте в договоре.
          </p>
          <Link href="/kak-my-sostavlyaem-rejting" className="text-[13px] font-medium text-accent hover:underline">
            Как мы составляем рейтинг
          </Link>
        </div>
      </section>

      <section className="border-y border-line bg-white py-12 md:py-16">
        <div className="container-fv">
          <h2 className="text-[26px] sm:text-[32px]">Как это работает</h2>
          <p className="mt-2 max-w-[620px] text-[14px] text-muted sm:text-[15px]">
            Никаких «оставьте номер — перезвоним». Вы сами выбираете предложение и переходите
            на сайт кредитора.
          </p>
          <ol className="mt-7 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="card p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-accent-soft text-accent">
                    <step.icon size={20} aria-hidden="true" />
                  </span>
                  <span className="num text-[12px] font-bold uppercase tracking-wider text-muted">
                    Шаг {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-[19px] font-bold">{step.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-fv py-12 md:py-16">
        <h2 className="text-[26px] sm:text-[32px]">Что можно сравнить</h2>
        <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATALOG.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="card group flex flex-col p-5 transition-shadow hover:shadow-[0_16px_40px_-16px_rgba(12,18,32,0.18)]"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-[12px] ${item.color}`}>
                <item.icon size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-[18px] font-bold">{item.title}</h3>
              <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-muted">{item.text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-accent">
                Смотреть
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-fv">
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-accent to-accent-2 p-6 text-white md:p-10">
          <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-white/70">
                Проверка шансов · 6 вопросов · 40 секунд
              </p>
              <h2 className="mt-3 text-[26px] leading-tight sm:text-[32px]">
                Узнайте, где вам вероятнее одобрят займ
              </h2>
              <p className="mt-2 max-w-[520px] text-[14px] leading-relaxed text-white/80 sm:text-[15px]">
                Ответьте на шесть вопросов — сервис оценит профиль, покажет факторы, которые влияют
                на решение, и отсортирует предложения под вас. Данные не отправляются на сервер.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href="/podbor"
                className="btn w-full bg-white text-accent hover:bg-white/90"
              >
                Проверить шансы
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <p className="text-center text-[12px] leading-snug text-white/70">
                Оценка основана на ваших ответах. Решение принимает МФО, одобрение не гарантировано.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-fv py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[26px] sm:text-[32px]">Статьи, которые экономят деньги</h2>
            <p className="mt-2 text-[14px] text-muted sm:text-[15px]">
              Разбираем условия договоров и считаем переплату на примерах.
            </p>
          </div>
          <Link href="/stati" className="btn btn-secondary btn-sm">
            Все статьи
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => (
            <Link
              key={article.slug}
              href={`/stati/${article.slug}`}
              className="card group flex flex-col p-5 transition-shadow hover:shadow-[0_16px_40px_-16px_rgba(12,18,32,0.18)]"
            >
              <span className="badge w-fit bg-accent-soft text-accent">{article.category}</span>
              <h3 className="mt-3 text-[18px] font-bold leading-snug group-hover:text-accent">
                {article.title}
              </h3>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{article.description}</p>
              <span className="mt-4 text-[12px] text-muted">
                {article.readingTime} мин чтения · {article.author}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-white py-12">
        <div className="container-fv grid gap-8 md:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="text-[24px]">Почему нам можно доверять</h2>
            <ul className="mt-5 space-y-4">
              {[
                {
                  title: "Только реестр Банка России",
                  text: "Каждый кредитор в базе имеет запись в реестре ЦБ, которую можно проверить по номеру в карточке.",
                },
                {
                  title: "ПСК всегда на видном месте",
                  text: "Полная стоимость кредита указана тем же кеглем, что и ставка, — без серого мелкого шрифта.",
                },
                {
                  title: "Редакция и автор",
                  text: "Материалы готовят авторы с опытом в финансовой журналистике, каждый текст проходит проверку редактора.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <Star size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <p className="text-[15px] font-semibold text-ink">{item.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3 text-[13px]">
              <Link href="/kak-my-sostavlyaem-rejting" className="link">
                Методика рейтинга
              </Link>
              <Link href="/redakciya" className="link">
                Редакция
              </Link>
              <Link href="/o-proekte" className="link">
                О проекте
              </Link>
            </div>
          </div>

          <div className="rounded-[20px] bg-page p-5">
            <h3 className="text-[17px] font-bold">Что мы не делаем</h3>
            <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted">
              <li>— не обещаем «100% одобрение» и не пишем «займ без отказа»;</li>
              <li>— не ставим таймеры и не пугаем «осталось 2 места»;</li>
              <li>— не публикуем выдуманные отзывы и не скрываем ПСК;</li>
              <li>— не передаём ваши ответы из визарда на сервер.</li>
            </ul>
            <p className="mt-4 border-t border-line pt-4 text-[12px] leading-relaxed text-muted">
              Сайт носит информационный характер. Finvery не является кредитной организацией
              и не взимает плату за подбор. 18+
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
