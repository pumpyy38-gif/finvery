"use client";

import { useState } from "react";
import { Star } from "lucide-react";

export function ReviewForm({ offerSlug, offerName }: { offerSlug: string; offerName: string }) {
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [honey, setHoney] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerSlug, author, rating, text, honey }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || data.error) {
        setState("error");
        setMessage(data.error ?? "Не получилось отправить. Попробуйте ещё раз.");
        return;
      }
      setState("sent");
      setMessage(data.message ?? "Спасибо! Отзыв появится после проверки.");
      setAuthor("");
      setText("");
      setRating(0);
    } catch {
      setState("error");
      setMessage("Сервер не ответил. Попробуйте позже.");
    }
  }

  if (state === "sent") {
    return (
      <div className="rounded-[16px] border border-line bg-white p-4">
        <p className="text-[14px] font-semibold text-ink">Отзыв отправлен</p>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[16px] border border-line bg-white p-4">
      <p className="text-[14px] font-semibold text-ink">Оставить отзыв о {offerName}</p>
      <p className="mt-1 text-[12px] leading-relaxed text-muted">
        Пишите по делу: как прошла заявка, сколько одобрили, что было с возвратом. Отзывы публикуем после
        проверки, персональные данные и ссылки удаляем.
      </p>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-[12px] font-medium text-ink">Ваше имя</span>
          <input
            className="mt-1 h-10 w-full rounded-[10px] border border-line bg-white px-2.5 text-[14px] text-ink outline-none focus:border-accent"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={40}
            placeholder="Например, Дмитрий"
            required
          />
        </label>
        <label className="block">
          <span className="text-[12px] font-medium text-ink">Оценка</span>
          <div className="mt-1 flex h-10 items-center gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                onMouseEnter={() => setHover(value)}
                onMouseLeave={() => setHover(0)}
                aria-label={`${value} из 5`}
                aria-pressed={rating === value}
                className="p-0.5"
              >
                <Star
                  size={22}
                  aria-hidden="true"
                  className={
                    value <= (hover || rating) ? "fill-[#F59E0B] text-[#F59E0B]" : "text-[#DDE2EC]"
                  }
                />
              </button>
            ))}
            <span className="ml-1 text-[12px] text-muted">{rating ? `${rating} из 5` : "не выбрана"}</span>
          </div>
        </label>
      </div>

      <label className="mt-3 block">
        <span className="text-[12px] font-medium text-ink">Отзыв</span>
        <textarea
          rows={4}
          className="mt-1 w-full rounded-[10px] border border-line bg-white px-2.5 py-2 text-[13px] leading-relaxed text-ink outline-none focus:border-accent"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          placeholder="Что было при оформлении, сколько одобрили, как прошёл возврат"
          required
        />
        <span className="mt-1 block text-[11px] text-muted">{text.length} / 2000</span>
      </label>

      {/* ловушка для ботов */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honey}
        onChange={(e) => setHoney(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {message && state === "error" && (
        <p className="mt-2 rounded-[10px] bg-warn-soft px-3 py-2 text-[12px] text-warn">{message}</p>
      )}

      <button
        type="submit"
        disabled={state === "sending" || !rating || author.trim().length < 2 || text.trim().length < 20}
        className="btn btn-primary btn-sm mt-3 disabled:opacity-60"
      >
        {state === "sending" ? "Отправляю…" : "Отправить отзыв"}
      </button>
    </form>
  );
}
