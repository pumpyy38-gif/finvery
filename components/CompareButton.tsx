"use client";

import { Columns3 } from "lucide-react";
import { useCompare } from "@/lib/use-compare";
import { track } from "@/lib/track";

/** Маленькая кнопка сравнения — единственная клиентская часть карточки. */
export function CompareButton({ id, name }: { id: string; name: string }) {
  const compare = useCompare();
  const selected = compare.has(id);

  return (
    <button
      type="button"
      onClick={() => {
        compare.toggle(id);
        track("compare_toggle", { id });
      }}
      aria-pressed={selected}
      aria-label={selected ? `Убрать ${name} из сравнения` : `Сравнить ${name}`}
      title={selected ? "Убрать из сравнения" : "Добавить к сравнению"}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
        selected
          ? "border-accent bg-accent-soft text-accent"
          : "border-transparent text-[#b6bdcc] hover:border-line hover:text-ink"
      }`}
    >
      <Columns3 size={16} aria-hidden="true" />
    </button>
  );
}
