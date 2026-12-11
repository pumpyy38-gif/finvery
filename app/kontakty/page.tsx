import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, ShieldAlert } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Контакты",
  description:
    "Как связаться с редакцией Finvery: почта для вопросов, исправлений и предложений о сотрудничестве. Что делать при подозрении на мошенничество.",
  alternates: { canonical: "/kontakty" },
};

export default function ContactsPage() {
  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: "Контакты" }]} />
          <h1 className="mt-3 text-[28px] leading-tight sm:text-[36px]">Контакты</h1>
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-muted">
            Мы отвечаем на письма в течение рабочего дня. Телефонной поддержки нет — все обращения
            в письменном виде, чтобы ничего не потерялось.
          </p>
        </div>
      </div>

      <div className="container-fv py-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="card p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent">
              <Mail size={18} aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-[17px] font-bold">Общие вопросы и редакция</h2>
            <p className="mt-1 text-[14px] text-muted">hello@finvery.ru</p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Вопросы по материалам, исправления, предложения тем. Укажите ссылку на страницу.
            </p>
          </div>

          <div className="card p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent">
              <MessageSquare size={18} aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-[17px] font-bold">Сотрудничество</h2>
            <p className="mt-1 text-[14px] text-muted">partners@finvery.ru</p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Для кредиторов и партнёрских сетей: подключение предложений, уточнение условий,
              обновление данных.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-[20px] border border-line bg-white p-5">
          <h2 className="text-[17px] font-bold">Сведения о владельце сервиса</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-[14px] sm:grid-cols-2">
            <div className="flex gap-2">
              <dt className="min-w-[150px] text-muted">Сервис</dt>
              <dd className="text-ink">finvery.ru — информационный проект</dd>
            </div>
            <div className="flex gap-2">
              <dt className="min-w-[150px] text-muted">Владелец</dt>
              <dd className="text-ink">физическое лицо (Российская Федерация)</dd>
            </div>
            <div className="flex gap-2">
              <dt className="min-w-[150px] text-muted">Деятельность</dt>
              <dd className="text-ink">информационное сравнение финансовых продуктов</dd>
            </div>
            <div className="flex gap-2">
              <dt className="min-w-[150px] text-muted">Обращения</dt>
              <dd className="text-ink">hello@finvery.ru</dd>
            </div>
          </dl>
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            Finvery не является кредитной организацией, микрофинансовой организацией или
            работодателем: сервис не выдаёт займы, не принимает платежи и не проводит собеседования.
            Реквизиты владельца предоставляются по письменному запросу на hello@finvery.ru.
          </p>
        </div>

        <div className="mt-4 rounded-[20px] border border-warn/30 bg-warn-soft p-5">
          <h2 className="flex items-center gap-2 text-[16px] font-bold text-warn">
            <ShieldAlert size={18} aria-hidden="true" />
            Если вам звонят «от Finvery»
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-warn">
            Мы не звоним, не пишем в мессенджерах, не просим коды из СМС, не предлагаем «гарантированное
            одобрение за оплату» и не запрашиваем данные карты. Любой такой контакт — мошенничество.
            Сообщите нам на hello@finvery.ru, и мы предупредим пользователей.
          </p>
        </div>

        <article className="prose-fv mt-8 max-w-[760px]">
          <h2>Реквизиты</h2>
          <p>
            Сервис finvery.ru — информационный проект. Finvery не является кредитной организацией,
            микрофинансовой компанией или платёжным агентом, не выдаёт займы и не принимает платежи.
            Все решения о выдаче принимают кредиторы, указанные в карточках предложений.
          </p>
          <p>
            Юридические документы: <Link href="/politika">политика конфиденциальности</Link>,{" "}
            <Link href="/cookies">cookie</Link>, <Link href="/soglasie">согласие на обработку данных</Link>.
          </p>
        </article>
      </div>
    </>
  );
}
