import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./fonts.css";
import { SiteShell } from "@/components/SiteShell";
import { Metrika } from "@/components/Metrika";
import { ClickTracker } from "@/components/ClickTracker";
import { ChunkErrorRecovery } from "@/components/ChunkErrorRecovery";
import { OffersProvider } from "@/components/OffersProvider";
import { getOffers } from "@/lib/db";
import { slimOffers } from "@/lib/offer-slim";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL("https://finvery.ru"),
  title: {
    default: "Finvery — сравнение займов и карт с расчётом переплаты",
    template: "%s — Finvery",
  },
  description:
    "Подберите микрозаём или карту за 60 секунд: переплата в рублях, шанс одобрения по вашему профилю и честное сравнение условий. Реестр Банка России, ПСК, маркировка рекламы.",
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/feed.xml", title: "Finvery — статьи" }] },
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "Finvery",
    title: "Finvery — сравнение займов и карт с расчётом переплаты",
    description:
      "Калькулятор переплаты, шанс одобрения и сравнение до трёх предложений. Без обещаний «100% одобрение».",
    url: "/",
    images: [
      {
        url: "/brand/og.png",
        width: 1200,
        height: 630,
        alt: "Finvery — сравнение займов с расчётом переплаты",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Finvery — займы и карты без мелкого шрифта",
    description: "Переплата в рублях, ПСК и реестр ЦБ в каждой карточке.",
    images: ["/brand/og.png"],
  },
  robots: { index: true, follow: true },
  applicationName: "Finvery",
  authors: [{ name: "Редакция Finvery", url: "https://finvery.ru/redakciya" }],
  keywords: ["займы", "микрозаймы", "сравнение МФО", "дебетовые карты", "кредитные карты", "переплата"],
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#4F46E5",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Finvery",
  url: "https://finvery.ru",
  logo: "https://finvery.ru/logo.svg",
  description:
    "Информационный сервис сравнения микрозаймов, дебетовых и кредитных карт в России.",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    email: "jobino.report@mail.ru",
    availableLanguage: ["ru"],
  },
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Finvery",
  url: "https://finvery.ru",
  inLanguage: "ru-RU",
  potentialAction: {
    "@type": "SearchAction",
    target: "https://finvery.ru/zajmy?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const offers = getOffers();

  return (
    <html lang="ru">
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[12px] focus:bg-white focus:px-4 focus:py-3 focus:text-[14px] focus:font-semibold focus:shadow-lg"
        >
          Перейти к содержимому
        </a>
        <OffersProvider offers={slimOffers(offers)}>
          <SiteShell>{children}</SiteShell>
        </OffersProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <ChunkErrorRecovery />
        <ClickTracker />
        <Metrika />
      </body>
    </html>
  );
}
