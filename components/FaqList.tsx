import type { FaqItem } from "@/lib/types";

type Props = {
  items: FaqItem[];
  title?: string;
  withSchema?: boolean;
  id?: string;
};

/** Аккордеон на нативных details — работает без JS и доступен с клавиатуры. */
export function FaqList({ items, title = "Частые вопросы", withSchema = false, id = "faq" }: Props) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <section id={id} className="mt-10" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-[24px] font-extrabold sm:text-[28px]">
        {title}
      </h2>
      <div className="mt-4 divide-y divide-line overflow-hidden rounded-[20px] border border-line bg-white">
        {items.map((item) => (
          <details key={item.q} className="group px-4 py-1 sm:px-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {item.q}
              <span
                aria-hidden="true"
                className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-page text-muted transition-transform group-open:rotate-45"
              >
                <span className="absolute h-[1.5px] w-3 rounded bg-current" />
                <span className="absolute h-3 w-[1.5px] rounded bg-current group-open:opacity-0" />
              </span>
            </summary>
            <p className="pb-4 pr-8 text-[14px] leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
      {withSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </section>
  );
}
