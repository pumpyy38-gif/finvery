"use client";

import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useOffers } from "@/components/OffersProvider";
import { useCompare } from "@/lib/use-compare";

export function CompareBar() {
  const offers = useOffers();
  const compare = useCompare();
  const selected = compare.ids
    .map((id) => offers.find((o) => o.id === id))
    .filter((o): o is (typeof offers)[number] => Boolean(o));

  if (!compare.ready || selected.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-16 z-30 px-3 pb-2 md:bottom-4">
      <div className="mx-auto flex max-w-[900px] flex-wrap items-center gap-3 rounded-[16px] border border-line bg-white p-3 shadow-[0_16px_40px_-16px_rgba(12,18,32,0.28)]">
        <p className="text-[13px] font-semibold text-ink">
          К сравнению: <span className="num">{selected.length}</span> из 3
        </p>
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {selected.map((offer) => (
            <span
              key={offer.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-page py-1 pl-2 pr-1 text-[12px] font-medium text-ink"
            >
              <span
                aria-hidden="true"
                className="flex h-4 w-4 items-center justify-center rounded-[4px] text-[8px] font-bold text-white"
                style={{ backgroundColor: offer.logoColor }}
              >
                {offer.logoText}
              </span>
              {offer.name}
              <button
                type="button"
                onClick={() => compare.toggle(offer.id)}
                aria-label={`Убрать ${offer.name} из сравнения`}
                className="flex h-5 w-5 items-center justify-center rounded-full text-muted hover:bg-white hover:text-ink"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
        <Link
          href={`/sravnenie?ids=${selected.map((o) => o.id).join(",")}`}
          className="btn btn-primary btn-sm ml-auto"
        >
          Сравнить
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
