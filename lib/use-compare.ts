import { useEffect, useState } from "react";
import { COMPARE_EVENT, readCompare, toggleCompare } from "@/lib/compare";

export function useCompare() {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIds(readCompare());
    setReady(true);
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<string[]>).detail;
      setIds(Array.isArray(detail) ? detail : readCompare());
    };
    window.addEventListener(COMPARE_EVENT, onChange);
    const onStorage = () => setIds(readCompare());
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(COMPARE_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return {
    ids,
    ready,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => setIds(toggleCompare(id)),
  };
}
