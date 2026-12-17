export type OfferType = "mfo" | "debit" | "credit" | "loan" | "service" | "job";
export type GettingMethod = "card" | "sbp" | "account" | "cash";
export type ApprovalLevel = "high" | "medium" | "low";

export type Review = {
  author: string;
  date: string;
  rating: number;
  text: string;
};

export type FaqItem = {
  q: string;
  a: string;
};

export type Offer = {
  id: string;
  slug: string;
  name: string;
  legalName: string;
  inn: string;
  regNumber: string;
  type: OfferType;
  logoText: string;
  logoColor: string;
  amountMin: number;
  amountMax: number;
  termMin: number;
  termMax: number;
  rateDayMin: number;
  rateDayMax: number;
  /** Ставка, по которой считаем демонстрационную переплату, % в день */
  rateDayCalc: number;
  pskMin: number;
  pskMax: number;
  firstLoanFree: boolean;
  /** Доход с клика по данным партнёрской сети (₽), для приоритизации витрины */
  epc?: number;
  /** Конверсия клик → заявка, % (данные сети) */
  cr?: number;
  /** Выплата за одобренного клиента, ₽ */
  payout?: number;
  /** Время рассмотрения заявки в минутах (по данным кредитора) */
  decisionMinutes?: number;
  approvalLevel: ApprovalLevel;
  gettingMethods: GettingMethod[];
  requirements: {
    ageMin: number;
    ageMax: number;
    docs: string[];
    creditHistory: string;
  };
  tags: string[];
  rating: number | null;
  reviewsCount: number;
  offerUrl: string;
  updatedAt: string;
  highlights: string[];
  tagline: string;
  about: string;
  pros: string[];
  attention: string[];
  reviews: Review[];
  faq: FaqItem[];
  /** Для банковских карт и сервисов — короткие условия вместо срока займа */
  cardTerms?: {
    service: string;
    cashback?: string;
    grace?: string;
    limitNote?: string;
    rateText?: string;
  };
  /** Черновик не показывается на сайте */
  published?: boolean;
  /** Логотип бренда (локальный файл или URL) */
  logoUrl?: string;
  /** Кредит наличными: годовая ставка и срок в месяцах */
  loanMeta?: {
    rateAnnual?: number;
    termMonthsMin?: number;
    termMonthsMax?: number;
  };
  /** HR-вакансия */
  jobMeta?: {
    position?: string;
    income?: string;
    schedule?: string;
    employment?: string;
    city?: string;
  };
};

export type Article = {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  readingTime: number;
  author: string;
  content: string;
  /** Черновик скрыт из выдачи и карты сайта; по прямому адресу открывается. */
  published?: boolean;
};

export type Collection = {
  slug: string;
  h1: string;
  title: string;
  description: string;
  lead: string;
  bullets: string[];
  sections: { heading: string; text: string }[];
  faq: FaqItem[];
  updatedAt: string;
};

/** Отзыв посетителя: появляется на карточке только после модерации */
export type UserReview = {
  id: string;
  offerId: string;
  offerSlug: string;
  author: string;
  rating: number; // 1..5
  text: string;
  createdAt: string;
  status: "pending" | "published" | "hidden";
  /** IP не храним целиком — только хеш для защиты от накрутки */
  ipHash?: string;
};
