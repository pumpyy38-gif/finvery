import Link from "next/link";
import { Logo } from "./Logo";

const COLUMNS = [
  {
    title: "Продукты",
    links: [
      { href: "/zajmy", label: "Микрозаймы" },
      { href: "/zajmy/bez-procentov", label: "Займы под 0%" },
      { href: "/karty/debetovye", label: "Дебетовые карты" },
      { href: "/karty/kreditnye", label: "Кредитные карты" },
      { href: "/kreditnye-servisy", label: "Кредитные сервисы" },
    ],
  },
  {
    title: "Подборки",
    links: [
      { href: "/zajmy/po-pasportu", label: "По паспорту" },
      { href: "/zajmy/10000", label: "Займ 10 000 ₽" },
      { href: "/zajmy/s-plohoj-kreditnoj-istoriej", label: "С плохой КИ" },
      { href: "/zajmy/srochno", label: "Срочно" },
      { href: "/zajmy/pervyj-zajm", label: "Первый займ" },
    ],
  },
  {
    title: "Сервис",
    links: [
      { href: "/podbor", label: "Проверка шансов" },
      { href: "/sravnenie", label: "Сравнение" },
      { href: "/otzyvy", label: "Отзывы" },
      { href: "/stati", label: "Статьи" },
      { href: "/kak-my-sostavlyaem-rejting", label: "Наша методика" },
    ],
  },
  {
    title: "Проект",
    links: [
      { href: "/o-proekte", label: "О проекте" },
      { href: "/redakciya", label: "Редакция" },
      { href: "/kontakty", label: "Контакты" },
      { href: "/politika", label: "Политика конфиденциальности" },
      { href: "/cookies", label: "Cookie" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-white pb-40 md:pb-28">
      <div className="container-fv pt-12">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-3 max-w-[280px] text-[14px] leading-relaxed text-muted">
              Сравнение микрозаймов и банковских карт с расчётом переплаты до подачи заявки.
              Без давления и обещаний «одобрим всем».
            </p>
            <p className="mt-4 text-[13px] font-semibold text-ink">18+</p>
            <p className="mt-2 max-w-[280px] text-[12px] leading-relaxed text-muted">
              Информация носит справочный характер и не является индивидуальной инвестиционной
              или финансовой рекомендацией.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-[13px] font-bold uppercase tracking-wide text-ink">{col.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[14px] text-muted transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 space-y-3 border-t border-line pt-6 text-[12px] leading-relaxed text-muted">
          <p>
            © Finvery, 2026. Сайт finvery.ru — информационный сервис сравнения финансовых
            продуктов. Finvery не является кредитной организацией, не выдаёт займы и не принимает
            платежи. Решение о выдаче принимает кредитор; одобрение не гарантировано.
          </p>
          <p>
            Все предложения на сайте являются рекламой и размещены на коммерческой основе.
            Условия, указанные в карточках, могут отличаться от актуальных на сайте кредитора:
            проверяйте их в договоре. ПСК указана в процентах годовых и рассчитана по формуле,
            установленной Банком России.
          </p>
          <p>
            Сведения о кредиторах: организационно-правовая форма, ИНН и номер записи в реестре
            Банка России указаны в каждой карточке предложения. Данные обновлены 10.12.2026.
          </p>
        </div>
      </div>
    </footer>
  );
}
