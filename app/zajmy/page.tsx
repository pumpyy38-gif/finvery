import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogView } from "@/components/CatalogView";
import { EditorPick } from "@/components/EditorPick";
import { featuredRank } from "@/lib/featured";
import { FaqList } from "@/components/FaqList";
import { getOffers } from "@/lib/db";
import { pskText, rub } from "@/lib/format";

export const metadata: Metadata = {
  title: "Займы онлайн на карту 2026 — сравнение 70+ МФО по переплате",
  description:
    "Займы онлайн на карту: 70+ МФО из реестра ЦБ, суммы до 100 000 ₽, срок от 5 дней. Переплата в рублях, фильтры по сумме и сроку, честная оценка шансов одобрения.",
  alternates: { canonical: "/zajmy" },
  openGraph: {
    title: "Займы онлайн на карту — сравнение МФО по переплате",
    description:
      "Фильтры по сумме и сроку, переплата в рублях, ПСК и реестровые номера ЦБ в каждой карточке.",
    url: "/zajmy",
  },
};

const FAQ = [
  {
    q: "Как выбрать микрозайм, если нужна небольшая сумма?",
    a: "Начните с суммы: если нужно 10 000 ₽ на две недели, ищите предложения с льготным первым займом — переплата будет нулевой при возврате в срок. Если сумма больше 30 000 ₽, смотрите компании со сроком от 30 дней: платёж будет посильным.",
  },
  {
    q: "Почему переплата в карточке отличается от рекламы?",
    a: "В рекламе указывают минимальную ставку при идеальных условиях. Мы считаем переплату по ставке из договора для выбранной вами суммы и срока, без скидок и промо-условий. Поэтому цифры могут быть выше — это честнее.",
  },
  {
    q: "Что такое ПСК и зачем она нужна?",
    a: "ПСК — полная стоимость кредита в процентах годовых. Она включает проценты и обязательные платежи по договору. ПСК позволяет сравнивать предложения с разными сроками, но для коротких займов полезнее смотреть переплату в рублях.",
  },
  {
    q: "Обязательно ли быть в реестре Банка России?",
    a: "Да. Легальная микрофинансовая организация обязана быть в реестре ЦБ. Номер записи указан в каждой карточке — его можно проверить на сайте Банка России. Если компании нет в реестре, займ там брать нельзя.",
  },
  {
    q: "Дадут ли займ, если раньше были просрочки?",
    a: "Шанс есть, но зависит от давности и количества просрочек. В подборке есть компании с лояльным скорингом, однако гарантий нет: решение принимает кредитор. Перед заявкой стоит проверить кредитную историю.",
  },
  {
    q: "Сколько заявок можно подавать за день?",
    a: "Рекомендуем не больше двух. Каждая заявка оставляет запрос в бюро кредитных историй, и большое количество запросов подряд снижает шансы на одобрение в следующий раз.",
  },
];

export default function ZajmyPage() {
  const offers = getOffers();
  const mfoOffers = offers.filter((o) => o.type === "mfo");

  const pick = [...mfoOffers].sort((a, b) => featuredRank(a) - featuredRank(b))[0];
  const pickReasons = pick
    ? [
        pick.firstLoanFree ? "Первый займ под 0% — переплата 0 ₽ при возврате в срок" : "Прозрачная ставка без скрытых комиссий",
        pick.approvalLevel === "high" ? "Заявки одобряют чаще, чем в среднем по рынку" : "Мягкие требования к заёмщику",
        pick.decisionMinutes
          ? `Решение за ${pick.decisionMinutes} мин, деньги на карту или по СБП`
          : "Заявка онлайн, деньги на карту или по СБП",
        `Сумма до ${pick.amountMax.toLocaleString("ru-RU")} ₽, срок ${pick.termMin}–${pick.termMax} дн.`,
      ].filter(Boolean)
    : [];
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Микрозаймы: сравнение МФО",
    numberOfItems: mfoOffers.length,
    itemListElement: mfoOffers.map((offer, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `https://finvery.ru/offer/${offer.slug}`,
      name: offer.name,
    })),
  };

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: "Займы" }]} />
          <h1 className="mt-2 text-[26px] leading-tight sm:mt-3 sm:text-[38px]">
            Микрозаймы: сравнение {mfoOffers.length} МФО по переплате
          </h1>
          <p className="mt-2 hidden max-w-[760px] text-[15px] leading-relaxed text-muted sm:block sm:text-[16px]">
            Все компании — в реестре Банка России. Мы считаем, сколько вы вернёте, а не только
            «ставку от». Настройте сумму и срок — карточки пересчитают переплату под ваши
            параметры.
          </p>
          <div className="mt-3 hidden flex-wrap gap-x-6 gap-y-2 text-[12px] text-muted sm:flex">
            <span>Обновлено 10.12.2026</span>
            <span>ПСК указана в каждой карточке</span>
            <span>18+</span>
            <span>Решение принимает кредитор</span>
          </div>
        </div>
      </div>

      <div className="container-fv py-6">
        {pick && <EditorPick offer={pick} reasons={pickReasons} />}
        <CatalogView title="Микрозаймы" />

        <section className="mt-10 rounded-[20px] border border-line bg-white p-5">
          <h2 className="text-[20px] font-extrabold">Частые запросы</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            Готовые подборки по сумме, сроку, ситуации и городу — с расчётом переплаты.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { href: "/zajmy/onlajn", label: "Займы онлайн" },
              { href: "/zajmy/na-kartu-srochno", label: "Срочно на карту" },
              { href: "/zajmy/do-zarplaty", label: "До зарплаты" },
              { href: "/zajmy/bez-otkazov", label: "Высокий шанс" },
              { href: "/zajmy/5000", label: "Займ 5 000 ₽" },
              { href: "/zajmy/10000", label: "Займ 10 000 ₽" },
              { href: "/zajmy/15000", label: "Займ 15 000 ₽" },
              { href: "/zajmy/30000", label: "Займ 30 000 ₽" },
              { href: "/zajmy/50000", label: "Займ 50 000 ₽" },
              { href: "/zajmy/100000", label: "Займ 100 000 ₽" },
              { href: "/zajmy/na-7-dnej", label: "На 7 дней" },
              { href: "/zajmy/na-14-dnej", label: "На 14 дней" },
              { href: "/zajmy/na-30-dnej", label: "На 30 дней" },
              { href: "/zajmy/posle-otkaza", label: "После отказа" },
              { href: "/zajmy/bez-raboty", label: "Без работы" },
              { href: "/zajmy/pensioneram", label: "Пенсионерам" },
              { href: "/zajmy/studentam", label: "Студентам" },
              { href: "/zajmy/nalichnymi", label: "Наличными" },
              { href: "/zajmy/zajm-moskva", label: "В Москве" },
              { href: "/zajmy/zajm-izhevsk", label: "В Ижевске" },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="chip">
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="prose-fv mt-12 max-w-[820px]">
          <h2>Как мы считаем переплату</h2>
          <p>
            В каждой карточке указаны три ключевые метрики: максимальная сумма, срок и ставка
            в день. Но выбирать по ставке неудобно: 0,8% в день за 7 дней — это 5,6% от суммы,
            а те же 0,8% за 30 дней — уже 24%. Поэтому рядом с цифрами мы показываем переплату
            в рублях для той суммы и срока, которые вы выбрали в фильтрах.
          </p>
          <p>
            Формула простая: сумма × ставка в день × количество дней. Если у компании есть
            льготный первый займ, при включённом флаге «первый займ» переплата равна нулю.
            Итоговая сумма к возврату — сумма займа плюс переплата. Мы не учитываем возможные
            штрафы за просрочку: это уже не стоимость займа, а последствия нарушения договора.
          </p>

          <h2>Что важно проверить до подачи заявки</h2>
          <ul>
            <li>
              <strong>Реестр Банка России.</strong> Номер записи есть в карточке; проверить его
              можно на сайте ЦБ. Работа с компанией вне реестра — риск для денег и данных.
            </li>
            <li>
              <strong>ПСК.</strong> Полная стоимость кредита указана тем же кеглем, что и ставка:
              так требует закон, и мы не прячем её в мелкий серый текст.
            </li>
            <li>
              <strong>Требования.</strong> Возраст, подтверждение дохода, карта на ваше имя —
              формальные фильтры, которые срабатывают до скоринга. Если не подходите по ним,
              заявка уйдёт в отказ и оставит запрос в истории.
            </li>
            <li>
              <strong>Способ получения.</strong> СБП быстрее, на карту — универсальнее, наличные
              доступны не у всех. Фильтр по способу получения экономит время.
            </li>
          </ul>

          <h2>Сколько стоит займ на 15 000 ₽</h2>
          <p>
            Ориентир по рынку при ставке 0,8% в день и сроке 21 день: переплата около
            {" "}{rub(15000 * 0.8 * 21 / 100)}, итого к возврату {rub(15000 + 15000 * 0.8 * 21 / 100)}.
            Для сравнения: у компаний с льготным первым займом при тех же параметрах переплата
            составит 0 ₽ — но только при возврате в срок.
          </p>
          <p>
            Разброс ПСК в подборке — от {pskText(offers[0])} до {pskText(offers[6])}. Это
            нормально для рынка МФО: короткие займы всегда имеют высокую ПСК в пересчёте на год,
            поэтому итоговую выгоду считайте в рублях.
          </p>

          <h2>Как повысить шанс одобрения</h2>
          <ol>
            <li>Подавайте не больше двух заявок в сутки — частые запросы снижают скоринг.</li>
            <li>Просите сумму, которую реально сможете вернуть в срок: нагрузка учитывается.</li>
            <li>Проверьте кредитную историю: две бесплатные проверки в год доступны каждому.</li>
            <li>Убедитесь, что карта и телефон оформлены на ваше имя — иначе будет отказ.</li>
            <li>Начните с компании с высоким процентом одобрений, а не с самой низкой ставки.</li>
          </ol>

          <h2>Если пришёл отказ</h2>
          <p>
            Отказ не означает, что займ недоступен в принципе. Сделайте паузу 30 дней, закройте
            мелкие задолженности, проверьте отчёт в бюро кредитных историй и подайте заявку
            в компанию с мягким скорингом на меньшую сумму. Подробный план — в статье{" "}
            <Link href="/stati/otkaz-chto-delat">«Пришёл отказ: что делать дальше»</Link>.
          </p>
          <p>
            Мы не обещаем одобрение и не продаём «гарантированные» решения: решение принимает
            кредитор на основе своей модели скоринга. Наша задача — показать условия честно
            и помочь выбрать посильный займ.
          </p>
        </section>

        <FaqList items={FAQ} withSchema />

        <section className="mt-10 rounded-[20px] border border-line bg-white p-5">
          <h2 className="text-[20px] font-extrabold">Другие подборки</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { href: "/zajmy/pervyj-zajm", label: "Первый займ под 0%" },
              { href: "/zajmy/po-pasportu", label: "По паспорту" },
              { href: "/zajmy/s-plohoj-kreditnoj-istoriej", label: "С плохой историей" },
              { href: "/zajmy/srochno", label: "Срочно на карту" },
              { href: "/zajmy/10000", label: "10 000 ₽" },
              { href: "/zajmy/30000", label: "30 000 ₽" },
              { href: "/zajmy/na-kartu", label: "На карту" },
              { href: "/zajmy/bez-procentov", label: "Без процентов" },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="chip">
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      </div>
    </>
  );
}
