import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Редакция и авторы",
  description:
    "Кто пишет материалы Finvery: авторы, редактор, принципы работы с фактами и исправлениями.",
  alternates: { canonical: "/redakciya" },
};

const AUTHORS = [
  {
    name: "Анна Северова",
    role: "Автор, финансовая журналистика",
    bio: "Пишет о микрозаймах и банковских продуктах с 2019 года. Проверяет условия договоров и считает переплату по реальным тарифам.",
    topics: "Займы, карты, ПСК",
  },
  {
    name: "Илья Кравцов",
    role: "Автор, кредитные истории",
    bio: "Разбирает скоринг, отказы и работу бюро кредитных историй. Отвечает за материалы о том, как повысить шанс одобрения без обмана.",
    topics: "Скоринг, БКИ, отказы",
  },
  {
    name: "Мария Логинова",
    role: "Редактор",
    bio: "Проверяет каждый текст на соответствие законодательству о рекламе и потребительском кредите, следит за корректностью формулировок.",
    topics: "Редактура, право",
  },
];

export default function EditorialPage() {
  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: "Редакция" }]} />
          <h1 className="mt-3 text-[28px] leading-tight sm:text-[36px]">Редакция</h1>
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-muted">
            Материалы готовят авторы с опытом в финансовой журналистике. Каждый текст проходит
            проверку редактора и сверку условий с сайтами кредиторов.
          </p>
        </div>
      </div>

      <div className="container-fv py-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {AUTHORS.map((author) => (
            <div key={author.name} className="card p-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-[16px] font-bold text-accent">
                {author.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
              <h2 className="mt-3 text-[17px] font-bold">{author.name}</h2>
              <p className="text-[12px] text-muted">{author.role}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{author.bio}</p>
              <p className="mt-3 text-[11px] uppercase tracking-wide text-muted">{author.topics}</p>
            </div>
          ))}
        </div>

        <article className="prose-fv mt-8 max-w-[760px]">
          <h2>Принципы работы</h2>
          <ul>
            <li>Мы указываем источники: реестр Банка России, договоры и тарифы кредиторов.</li>
            <li>Не публикуем «займ без отказа» и «100% одобрение» — это недостоверная реклама.</li>
            <li>Не скрываем минусы: если у продукта дорогое продление, мы об этом пишем.</li>
            <li>Отделяем факты от оценок: цифры — из документов, выводы — наши.</li>
            <li>Исправляем ошибки открыто, с пометкой о правке.</li>
          </ul>

          <h2>Как сообщить об ошибке</h2>
          <p>
            Напишите на jobino.report@mail.ru с указанием страницы и того, что вызывает сомнение. Мы
            проверяем обращения в течение рабочего дня. Если ошибка подтвердилась — исправляем и
            указываем дату правки.
          </p>

          <h2>Реклама и редакционная независимость</h2>
          <p>
            Коммерческие материалы помечаются как реклама. Партнёры не согласовывают тексты статей
            и не влияют на оценки в каталоге. Подробнее — на странице{" "}
            <Link href="/kak-my-sostavlyaem-rejting">«Как мы составляем рейтинг»</Link>.
          </p>
        </article>
      </div>
    </>
  );
}
