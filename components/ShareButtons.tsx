"use client";

import { useState } from "react";
import { Check, Copy, Send, Share2 } from "lucide-react";

type Props = { url: string; title: string };

/** Кнопки «поделиться»: VK, Telegram, копировать ссылку. */
export function ShareButtons({ url, title }: Props) {
  const [copied, setCopied] = useState(false);
  const text = encodeURIComponent(title);
  const link = encodeURIComponent(url);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard может быть недоступен */
    }
  }

  return (
    <div className="mt-8 flex flex-wrap items-center gap-2 rounded-[16px] border border-line bg-page p-4">
      <span className="mr-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink">
        <Share2 size={15} aria-hidden="true" /> Поделиться
      </span>
      <a
        href={`https://vk.com/share.php?url=${link}&title=${text}`}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="chip"
      >
        ВКонтакте
      </a>
      <a
        href={`https://t.me/share/url?url=${link}&text=${text}`}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="chip"
      >
        <Send size={14} className="mr-1" aria-hidden="true" /> Telegram
      </a>
      <button type="button" onClick={copy} className="chip">
        {copied ? <Check size={14} className="mr-1 text-success" aria-hidden="true" /> : <Copy size={14} className="mr-1" aria-hidden="true" />}
        {copied ? "Ссылка скопирована" : "Копировать ссылку"}
      </button>
    </div>
  );
}
