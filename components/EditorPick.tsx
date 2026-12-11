import Link from "next/link";
import { CheckCircle2, Star } from "lucide-react";
import type { Offer } from "@/lib/types";
import { OfferCard } from "./OfferCard";

type Props = {
  offer: Offer;
  reasons: string[];
  amount?: number;
  term?: number;
};

/** «Лучший выбор»: одна рекомендуемая карточка с тремя понятными причинами. */
export function EditorPick({ offer, reasons, amount = 15000, term = 21 }: Props) {
  return (
    <section
      aria-labelledby="pick-title"
      className="mt-6 rounded-[22px] border border-accent/25 bg-accent-soft/40 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="pick-title" className="inline-flex items-center gap-2 text-[18px] font-extrabold text-ink">
          <Star size={17} className="fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
          Лучший выбор редакции
        </h2>
        <Link href={`/offer/${offer.slug}`} className="text-[12px] font-semibold text-accent hover:underline">
          Условия подробно
        </Link>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="max-w-[420px]">
          <OfferCard offer={offer} amount={amount} term={term} />
        </div>
        <ul className="grid gap-2">
          {reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2 text-[13px] leading-snug text-ink sm:text-[14px]">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
              {reason}
            </li>
          ))}
          <li className="mt-1 text-[11px] leading-relaxed text-muted">
            Оценка редакции по сумме условий, а не по размеру вознаграждения. Решение принимает кредитор,
            одобрение не гарантировано.
          </li>
        </ul>
      </div>
    </section>
  );
}
