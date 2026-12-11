"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import type { GettingMethod } from "@/lib/types";
import {
  chanceLabel,
  INITIAL_ANSWERS,
  rankOffers,
  scoreProfile,
  type Applications,
  type Credit,
  type Employment,
  type Income,
  type Loans,
  type WizardAnswers,
} from "@/lib/chance";
import { useOffers } from "@/components/OffersProvider";
import { number, percent, rub } from "@/lib/format";
import { DISCLAIMER_LONG } from "@/lib/copy";
import { track, trackClick } from "@/lib/track";

const KEY = "finvery:wizard";

const STEPS = [
  "Сумма",
  "Срок",
  "Возраст",
  "Доход и занятость",
  "Кредитная история",
  "Заявки за 30 дней",
];

const AMOUNT_PRESETS = [5000, 10000, 15000, 30000, 50000, 100000];
const TERM_PRESETS = [7, 14, 21, 30, 90, 180, 365];

function Choice({
  active,
  onClick,
  title,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-start gap-3 rounded-[14px] border p-3 text-left transition-colors ${
        active ? "border-accent bg-accent-soft" : "border-line bg-white hover:border-[#C9CFE0]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          active ? "border-accent bg-accent text-white" : "border-[#C9CFE0] bg-white"
        }`}
      >
        {active && <Check size={12} strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold text-ink">{title}</span>
        {hint && <span className="mt-0.5 block text-[12px] leading-snug text-muted">{hint}</span>}
      </span>
    </button>
  );
}

export function ChanceWizard() {
  const offers = useOffers();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState<WizardAnswers>(INITIAL_ANSWERS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WizardAnswers>;
        setAnswers((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      /* игнорируем */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(answers));
    } catch {
      /* игнорируем */
    }
  }, [answers, loaded]);

  const profile = useMemo(() => scoreProfile(answers), [answers]);
  const ranked = useMemo(() => rankOffers(answers, profile, offers), [answers, profile, offers]);

  function update<K extends keyof WizardAnswers>(key: K, value: WizardAnswers[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function restart() {
    setAnswers(INITIAL_ANSWERS);
    setStep(0);
    setDone(false);
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* игнорируем */
    }
  }

  if (!loaded) {
    return <div className="h-[380px] animate-pulse rounded-[20px] bg-white" />;
  }

  if (done) {
    return <Results answers={answers} ranked={ranked} profile={profile} onRestart={restart} onEdit={() => setDone(false)} />;
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold text-muted">
          Шаг {step + 1} из {STEPS.length} · {STEPS[step]}
        </p>
        <span className="badge bg-accent-soft text-accent">
          <ShieldCheck size={12} aria-hidden="true" /> данные не отправляются
        </span>
      </div>
      <div
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={step + 1}
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-label="Прогресс проверки шансов"
      >
        <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div className="mt-6 min-h-[240px]">
        {step === 0 && (
          <fieldset>
            <legend className="text-[18px] font-bold text-ink">Сколько нужно?</legend>
            <p className="mt-1 text-[13px] text-muted">Сумма влияет на шанс: небольшие суммы одобряют чаще.</p>
            <div className="mt-4 flex items-baseline justify-between">
              <label htmlFor="w-amount" className="text-[13px] font-medium text-ink">
                Сумма займа
              </label>
              <output htmlFor="w-amount" className="num text-[24px] font-extrabold text-ink">
                {number(answers.amount)} ₽
              </output>
            </div>
            <input
              id="w-amount"
              type="range"
              min={1000}
              max={100000}
              step={1000}
              value={answers.amount}
              onChange={(e) => update("amount", Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {AMOUNT_PRESETS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => update("amount", value)}
                  aria-pressed={answers.amount === value}
                  className="chip"
                  data-active={answers.amount === value}
                >
                  {number(value)} ₽
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <fieldset>
            <legend className="text-[18px] font-bold text-ink">На какой срок?</legend>
            <p className="mt-1 text-[13px] text-muted">Короткий срок — меньше переплата, но выше платёж в месяц.</p>
            <div className="mt-4 flex items-baseline justify-between">
              <label htmlFor="w-term" className="text-[13px] font-medium text-ink">
                Срок, дней
              </label>
              <output htmlFor="w-term" className="num text-[24px] font-extrabold text-ink">
                {answers.term}
              </output>
            </div>
            <input
              id="w-term"
              type="range"
              min={5}
              max={365}
              step={1}
              value={answers.term}
              onChange={(e) => update("term", Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {TERM_PRESETS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => update("term", value)}
                  aria-pressed={answers.term === value}
                  className="chip"
                  data-active={answers.term === value}
                >
                  {value} дн.
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <fieldset>
            <legend className="text-[18px] font-bold text-ink">Ваш возраст</legend>
            <p className="mt-1 text-[13px] text-muted">МФО чаще одобряют заёмщикам 22–45 лет, но это не правило.</p>
            <div className="mt-4 flex items-baseline justify-between">
              <label htmlFor="w-age" className="text-[13px] font-medium text-ink">
                Полных лет
              </label>
              <output htmlFor="w-age" className="num text-[24px] font-extrabold text-ink">
                {answers.age}
              </output>
            </div>
            <input
              id="w-age"
              type="range"
              min={18}
              max={75}
              step={1}
              value={answers.age}
              onChange={(e) => update("age", Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
            />
            <p className="mt-3 text-[12px] leading-snug text-muted">
              Возраст от 18 лет — обязательное требование для всех предложений в базе.
            </p>
          </fieldset>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-[18px] font-bold text-ink">Доход и занятость</h2>
            <p className="mt-1 text-[13px] text-muted">Эти данные никуда не отправляются — только для расчёта на этом экране.</p>
            <p className="mt-4 text-[13px] font-semibold text-ink">Ежемесячный доход</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {(
                [
                  { value: "low", title: "до 30 000 ₽", hint: "Низкая нагрузочная способность" },
                  { value: "mid", title: "30 000–70 000 ₽", hint: "Средний доход" },
                  { value: "high", title: "от 70 000 ₽", hint: "Высокий доход" },
                ] as { value: Income; title: string; hint: string }[]
              ).map((option) => (
                <Choice
                  key={option.value}
                  active={answers.income === option.value}
                  onClick={() => update("income", option.value)}
                  title={option.title}
                  hint={option.hint}
                />
              ))}
            </div>
            <p className="mt-4 text-[13px] font-semibold text-ink">Занятость</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {(
                [
                  { value: "official", title: "Официально", hint: "Трудовой договор" },
                  { value: "self", title: "Самозанятый", hint: "ИП, самозанятость" },
                  { value: "none", title: "Без работы", hint: "Сейчас не работаю" },
                ] as { value: Employment; title: string; hint: string }[]
              ).map((option) => (
                <Choice
                  key={option.value}
                  active={answers.employment === option.value}
                  onClick={() => update("employment", option.value)}
                  title={option.title}
                  hint={option.hint}
                />
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-[18px] font-bold text-ink">Кредитная история и текущие займы</h2>
            <p className="mt-1 text-[13px] text-muted">
              Не знаете точно? Проверьте бесплатно в бюро кредитных историй — дважды в год это бесплатно.
            </p>
            <p className="mt-4 text-[13px] font-semibold text-ink">Ваша история</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(
                [
                  { value: "good", title: "Без просрочек", hint: "Кредиты и займы гасил вовремя" },
                  { value: "late-closed", title: "Были просрочки, закрыты", hint: "Сейчас долгов нет" },
                  { value: "late-open", title: "Есть просрочка сейчас", hint: "Долг с просрочкой" },
                  { value: "none", title: "Кредитов не было", hint: "История пустая" },
                ] as { value: Credit; title: string; hint: string }[]
              ).map((option) => (
                <Choice
                  key={option.value}
                  active={answers.credit === option.value}
                  onClick={() => update("credit", option.value)}
                  title={option.title}
                  hint={option.hint}
                />
              ))}
            </div>
            <p className="mt-4 text-[13px] font-semibold text-ink">Сколько займов действует сейчас</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([0, 1, 2, 3] as Loans[]).map((value) => (
                <Choice
                  key={value}
                  active={answers.loans === value}
                  onClick={() => update("loans", value)}
                  title={value === 3 ? "3 и более" : `${value}`}
                />
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div>
            <h2 className="text-[18px] font-bold text-ink">Сколько заявок подавали за 30 дней?</h2>
            <p className="mt-1 text-[13px] text-muted">
              Это ключевой фактор: серия заявок снижает шанс одобрения, даже если история хорошая.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  { value: 0, title: "Ни одной" },
                  { value: 1, title: "Одну" },
                  { value: 2, title: "Две" },
                  { value: 5, title: "Пять и более" },
                ] as { value: Applications; title: string }[]
              ).map((option) => (
                <Choice
                  key={option.value}
                  active={answers.applications === option.value}
                  onClick={() => update("applications", option.value)}
                  title={option.title}
                />
              ))}
            </div>
            <p className="mt-4 text-[13px] font-semibold text-ink">Как удобнее получить деньги</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  { value: "card", title: "На карту" },
                  { value: "sbp", title: "По СБП" },
                  { value: "account", title: "На счёт" },
                  { value: "cash", title: "Наличными" },
                ] as { value: GettingMethod; title: string }[]
              ).map((option) => (
                <Choice
                  key={option.value}
                  active={answers.method === option.value}
                  onClick={() => update("method", option.value)}
                  title={option.title}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="btn btn-ghost btn-sm disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Назад
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            className="btn btn-primary btn-sm"
          >
            Далее
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setDone(true);
              track("wizard_complete", { score: profile.score, amount: answers.amount, term: answers.term });
            }}
            className="btn btn-primary btn-sm"
          >
            Показать предложения
            <Sparkles size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

function Results({
  answers,
  ranked,
  profile,
  onRestart,
  onEdit,
}: {
  answers: WizardAnswers;
  ranked: ReturnType<typeof rankOffers>;
  profile: ReturnType<typeof scoreProfile>;
  onRestart: () => void;
  onEdit: () => void;
}) {
  const positive = profile.factors.filter((f) => f.delta > 0);
  const negative = profile.factors.filter((f) => f.delta < 0);
  const headline =
    profile.level === "high"
      ? "Высокие шансы на одобрение"
      : profile.level === "medium"
        ? "Средние шансы — можно улучшить"
        : "Строгие требования: начните с меньшей суммы";

  const circumference = 2 * Math.PI * 52;
  const dash = (profile.score / 100) * circumference;

  return (
    <div className="space-y-4">
      <div className="card p-5 sm:p-6">
        <p className="text-[12px] font-bold uppercase tracking-wider text-muted">Ваш профиль</p>
        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative mx-auto h-[132px] w-[132px] shrink-0 sm:mx-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#E7EAF2" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={profile.level === "high" ? "#0EA06A" : profile.level === "medium" ? "#B25E00" : "#D92D20"}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${circumference}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="num font-display text-[30px] font-extrabold leading-none text-ink">{profile.score}</span>
              <span className="text-[11px] text-muted">из 100</span>
            </div>
          </div>
          <div>
            <h2 className="text-[22px] font-extrabold leading-tight sm:text-[24px]">{headline}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Для суммы {rub(answers.amount)} на {answers.term} дней. Подходящих предложений:{" "}
              <span className="font-semibold text-ink">{ranked.filter((r) => r.chance >= 55).length}</span> из {ranked.length}.
            </p>
            <p className="mt-2 text-[12px] leading-snug text-muted">{DISCLAIMER_LONG}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[14px] bg-success-soft p-3">
            <p className="text-[12px] font-bold uppercase tracking-wide text-success">Помогает</p>
            <ul className="mt-1.5 space-y-1">
              {positive.length > 0 ? (
                positive.map((f) => (
                  <li key={f.label} className="text-[12px] leading-snug text-[#14532d]">
                    {f.label}: {f.note}
                  </li>
                ))
              ) : (
                <li className="text-[12px] text-[#14532d]">Пока нет факторов, которые усиливают профиль</li>
              )}
            </ul>
          </div>
          <div className="rounded-[14px] bg-warn-soft p-3">
            <p className="text-[12px] font-bold uppercase tracking-wide text-warn">Мешает</p>
            <ul className="mt-1.5 space-y-1">
              {negative.length > 0 ? (
                negative.map((f) => (
                  <li key={f.label} className="text-[12px] leading-snug text-[#5b3200]">
                    {f.label}: {f.note}
                  </li>
                ))
              ) : (
                <li className="text-[12px] text-[#5b3200]">Явных минусов нет — профиль сильный</li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-bold">Предложения под ваш профиль</h2>
          <span className="badge bg-page text-muted">Сортировка по шансу</span>
        </div>
        <ul className="mt-3 divide-y divide-line">
          {ranked.slice(0, 6).map(({ offer, chance, fitsAmount, fitsTerm, fitsMethod }) => {
            const label = chanceLabel(chance);
            return (
              <li key={offer.id} className="flex flex-wrap items-center gap-3 py-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[12px] font-bold text-white"
                  style={{ backgroundColor: offer.logoColor }}
                >
                  {offer.logoText}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/offer/${offer.slug}`} className="text-[15px] font-semibold text-ink hover:text-accent">
                      {offer.name}
                    </Link>
                    <span
                      className={`badge ${
                        label.tone === "success" ? "bg-success-soft text-success" : label.tone === "warn" ? "bg-warn-soft text-warn" : "bg-page text-muted"
                      }`}
                    >
                      {label.text} · {chance}%
                    </span>
                    {chance >= 75 && <span className="badge bg-accent-soft text-accent">часто одобряют</span>}
                  </div>
                  <p className="mt-0.5 text-[12px] text-muted">
                    до {rub(offer.amountMax)}, {percent(offer.rateDayCalc)} в день
                    {!fitsAmount && " · сумма вне лимита"}
                    {!fitsTerm && " · срок вне диапазона"}
                    {!fitsMethod && " · другой способ получения"}
                  </p>
                </div>
                <a
                  href={offer.offerUrl || `/go/${offer.id}`}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() => {
                    trackClick(offer.id);
                    track("offer_click", { id: offer.id, place: "wizard" });
                  }}
                  className="btn btn-primary btn-sm"
                >
                  Перейти
                </a>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Реклама. Решение принимает кредитор, одобрение не гарантировано. Оценка основана на
          ваших ответах и статистике сервиса, а не на данных бюро кредитных историй.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onEdit} className="btn btn-secondary btn-sm">
          Изменить ответы
        </button>
        <button type="button" onClick={onRestart} className="btn btn-ghost btn-sm">
          <RotateCcw size={14} aria-hidden="true" />
          Начать заново
        </button>
        <Link href={`/zajmy?amount=${answers.amount}&term=${answers.term}&method=${answers.method}`} className="btn btn-ghost btn-sm">
          Открыть каталог с этими параметрами
        </Link>
      </div>
    </div>
  );
}
