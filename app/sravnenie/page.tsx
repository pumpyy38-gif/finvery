import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CompareView } from "@/components/CompareView";

export const metadata: Metadata = {
  title: "Сравнение займов и карт — таблица условий",
  description:
    "Сравните до трёх предложений в одной таблице: сумма, срок, ставка, ПСК, переплата, требования и шанс одобрения. Лучший показатель подсвечен.",
  alternates: { canonical: "/sravnenie" },
  robots: { index: false, follow: true },
};

export default function ComparePage() {
  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-fv py-5">
          <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: "Сравнение" }]} />
          <h1 className="mt-3 text-[28px] leading-tight sm:text-[36px]">Сравнение предложений</h1>
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-muted">
            До трёх предложений рядом: условия, переплата и требования. Лучший показатель в каждой
            строке выделен зелёным.
          </p>
        </div>
      </div>

      <div className="container-fv py-6">
        <Suspense fallback={<div className="h-[420px] animate-pulse rounded-[20px] bg-white" />}>
          <CompareView />
        </Suspense>
      </div>
    </>
  );
}
