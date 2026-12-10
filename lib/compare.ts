const KEY = "finvery:compare";
export const COMPARE_EVENT = "finvery:compare-change";
export const COMPARE_MAX = 3;

export function readCompare(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === "string").slice(0, COMPARE_MAX);
  } catch {
    return [];
  }
}

function emit(ids: string[]) {
  window.dispatchEvent(new CustomEvent<string[]>(COMPARE_EVENT, { detail: ids }));
}

export function writeCompare(ids: string[]): string[] {
  const next = Array.from(new Set(ids)).slice(0, COMPARE_MAX);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* приватный режим — просто игнорируем */
  }
  emit(next);
  return next;
}

export function toggleCompare(id: string): string[] {
  const current = readCompare();
  const next = current.includes(id)
    ? current.filter((x) => x !== id)
    : [...current, id].slice(0, COMPARE_MAX);
  return writeCompare(next);
}

export function clearCompare(): string[] {
  return writeCompare([]);
}
