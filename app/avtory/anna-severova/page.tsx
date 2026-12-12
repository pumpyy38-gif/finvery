import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Анна Северова — автор разборов",
  description:
    "Автор разборов Finvery: как считаю переплату по займам, откуда беру данные о МФО и что проверяю перед публикацией. Источники — реестр Банка России и договоры кредиторов.",
  alternates: { canonical: "/avtory/anna-severova" },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Анна Северова",
  jobTitle: "Автор разборов о займах и банковских картах",
  url: "https://finvery.ru/avtory/anna-severova",
  worksFor: { "@type": "Organization", name: "Finvery", url: "https://finvery.ru" },
  knowsAbout: [
    "микрозаймы",
    "полная стоимость кредита",
    "кредитная история",
    "договор займа",
    "реестр МФО Банка России",
  ],
  description:
    "Пишет разборы условий МФО и банковских карт для Finvery: считает переплату в рублях, проверяет данные о компаниях в реестре Банка России.",
};

export default function AuthorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs items={[{ href: "/", label: "Главная" }, { href: "/redakciya", label: "Редакция" }, { label: "Анна Северова" }]} />
          <h1 className="mt-3 text-[28px] leading-tight sm:text-[36px]">Анна Северова</h1>
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-muted">
            Автор разборов о займах, кредитных и дебетовых картах. Пишу про то, сколько человек реально
            вернёт, а не про «ставку от».
          </p>
        </div>
      </div>

      <div className="container-fv py-8">
        <div className="max-w-[760px] space-y-5 text-[15px] leading-relaxed text-ink">
          <p>
            Работаю с кредитными продуктами с 2019 года: сначала в поддержке клиентов микрофинансовой
            компании — принимала обращения по договорам, продлениям и просрочкам, потом перешла в
            контент. За это время разобрала несколько тысяч договоров займа и убедилась в простой вещи:
            почти все жалобы начинаются с одного — человек не посчитал переплату до подписания.
          </p>
          <p>
            В Finvery я отвечаю за разборы и статьи. Мой принцип: любая цифра в тексте должна быть
            проверяемой. Ставку, ПСК, лимиты и сроки я беру из анкеты кредитора, а не из рекламного
            баннера; наличие компании проверяю в реестре Банка России по номеру записи; если данных для
            оценки нет — так и пишу, «без оценки», вместо выдуманного рейтинга.
          </p>
          <p>
            Что я считаю своей задачей: показать разницу между предложениями в рублях за конкретный
            срок. Займ на 7 и на 30 дней — это разница в переплате в четыре раза, и это важнее любой
            «ставки от 0,8%». Поэтому в каждом разборе есть таблица с расчётом и формула, по которой
            вы можете пересчитать под свою сумму.
          </p>
          <p>
            Чего я не делаю: не обещаю одобрение (решение всегда принимает кредитор), не пишу «займ без
            отказа» и не ставлю оценки компаниям, о которых нет проверяемых данных. Если увидели
            ошибку в статье или в карточке — напишите через{" "}
            <Link href="/kontakty" className="text-accent hover:underline">
              страницу контактов
            </Link>
            , исправляю в течение двух рабочих дней.
          </p>

          <div className="rounded-[14px] border border-line bg-page p-4">
            <h2 className="text-[15px] font-bold">Где смотреть мои материалы</h2>
            <ul className="mt-2 space-y-1 text-[14px]">
              <li>
                <Link href="/stati" className="text-accent hover:underline">
                  Все статьи и разборы
                </Link>
              </li>
              <li>
                <Link href="/kak-my-sostavlyaem-rejting" className="text-accent hover:underline">
                  Методология: как мы считаем переплату
                </Link>
              </li>
              <li>
                <Link href="/redakciya" className="text-accent hover:underline">
                  Редакция и правила правок
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
