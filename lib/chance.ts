import type { GettingMethod, Offer } from "./types";

export type Income = "low" | "mid" | "high";
export type Employment = "official" | "self" | "none";
export type Credit = "good" | "late-closed" | "late-open" | "none";
export type Loans = 0 | 1 | 2 | 3;
export type Applications = 0 | 1 | 2 | 5;

export type WizardAnswers = {
  amount: number;
  term: number;
  age: number;
  income: Income;
  employment: Employment;
  credit: Credit;
  loans: Loans;
  applications: Applications;
  method: GettingMethod;
};

export const INITIAL_ANSWERS: WizardAnswers = {
  amount: 15000,
  term: 21,
  age: 30,
  income: "mid",
  employment: "official",
  credit: "good",
  loans: 0,
  applications: 0,
  method: "card",
};

export type Factor = { label: string; delta: number; note: string };

export type ProfileResult = {
  score: number;
  level: "high" | "medium" | "low";
  factors: Factor[];
};

export function scoreProfile(a: WizardAnswers): ProfileResult {
  let score = 55;
  const factors: Factor[] = [];

  const add = (label: string, delta: number, note: string) => {
    if (delta === 0) return;
    score += delta;
    factors.push({ label, delta, note });
  };

  if (a.age < 22) add("Возраст", -8, "Молодым заёмщикам без истории одобряют реже");
  else if (a.age <= 45) add("Возраст", 6, "Возраст в самой «спокойной» группе риска");
  else if (a.age <= 60) add("Возраст", 2, "Возраст подходит для большинства МФО");
  else add("Возраст", -10, "Часть компаний ограничивает возраст 65–70 годами");

  if (a.income === "high") add("Доход", 10, "Высокий доход снижает оценку риска");
  else if (a.income === "mid") add("Доход", 4, "Средний доход — нейтрально-положительный фактор");
  else add("Доход", -8, "Низкий доход повышает оценку долговой нагрузки");

  if (a.employment === "official") add("Занятость", 8, "Официальная работа подтверждает стабильность");
  else if (a.employment === "self") add("Занятость", 2, "Самозанятость учитывается, но с осторожностью");
  else add("Занятость", -12, "Без работы шанс одобрения заметно ниже");

  if (a.credit === "good") add("Кредитная история", 10, "Положительная история — сильный фактор");
  else if (a.credit === "late-closed") add("Кредитная история", -4, "Закрытые просрочки мешают, но не блокируют");
  else if (a.credit === "late-open") add("Кредитная история", -18, "Текущая просрочка — частая причина отказа");
  else add("Кредитная история", -3, "Без истории одобряют меньше и на меньшие суммы");

  if (a.loans === 0) add("Текущие займы", 4, "Нет действующих обязательств");
  else if (a.loans === 1) add("Текущие займы", 0, "Один действующий займ — нейтрально");
  else if (a.loans === 2) add("Текущие займы", -6, "Два займа повышают нагрузку");
  else add("Текущие займы", -14, "Три и более займа — высокий риск для кредитора");

  if (a.applications === 0) add("Заявки за 30 дней", 3, "Нет свежих заявок — хороший сигнал");
  else if (a.applications === 1) add("Заявки за 30 дней", 0, "Одна заявка — в пределах нормы");
  else if (a.applications === 2) add("Заявки за 30 дней", -8, "Две и более заявки снижают оценку");
  else add("Заявки за 30 дней", -14, "Много заявок подряд — признак высокого риска");

  if (a.amount <= 30000) add("Сумма", 3, "Небольшая сумма одобряется чаще");
  else if (a.amount >= 80000) add("Сумма", -6, "Крупные суммы требуют подтверждения дохода");

  const clamped = Math.max(20, Math.min(95, Math.round(score)));
  const level = clamped >= 70 ? "high" : clamped >= 45 ? "medium" : "low";

  return { score: clamped, level, factors };
}

export type OfferChance = {
  offer: Offer;
  chance: number;
  fitsAmount: boolean;
  fitsTerm: boolean;
  fitsMethod: boolean;
};

export function rankOffers(a: WizardAnswers, base: ProfileResult, list: Offer[]): OfferChance[] {
  const result: OfferChance[] = [];

  for (const offer of list) {
    if (offer.type !== "mfo") continue;

    const fitsAmount = a.amount >= offer.amountMin && a.amount <= offer.amountMax;
    const fitsTerm = a.term >= offer.termMin && a.term <= offer.termMax;
    const fitsMethod = offer.gettingMethods.includes(a.method);

    let chance = base.score;
    if (offer.approvalLevel === "high") chance += 8;
    if (offer.approvalLevel === "low") chance -= 10;
    if (!fitsAmount) chance -= 12;
    if (!fitsTerm) chance -= 8;
    if (!fitsMethod) chance -= 15;

    result.push({
      offer,
      chance: Math.max(12, Math.min(96, Math.round(chance))),
      fitsAmount,
      fitsTerm,
      fitsMethod,
    });
  }

  return result.sort((x, y) => y.chance - x.chance || (y.offer.rating ?? 0) - (x.offer.rating ?? 0));
}

export function chanceLabel(chance: number): { text: string; tone: "success" | "warn" | "muted" } {
  if (chance >= 75) return { text: "Высокие шансы", tone: "success" };
  if (chance >= 55) return { text: "Средние шансы", tone: "warn" };
  return { text: "Строгие требования", tone: "muted" };
}
