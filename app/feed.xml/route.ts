import { getArticles } from "@/lib/db";

const BASE = "https://finvery.ru";

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const revalidate = 3600;

export async function GET() {
  const articles = getArticles().slice(0, 50);
  const updated = articles[0]?.date ? new Date(articles[0].date) : new Date();

  const items = articles
    .map(
      (a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>${BASE}/stati/${a.slug}</link>
      <guid isPermaLink="true">${BASE}/stati/${a.slug}</guid>
      <pubDate>${new Date(a.date).toUTCString()}</pubDate>
      <category>${esc(a.category)}</category>
      <description>${esc(a.description)}</description>
      <content:encoded><![CDATA[${a.content}]]></content:encoded>
      <enclosure url="${BASE}/brand/og.png" type="image/png" length="0" />
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Finvery — займы и карты без мелкого шрифта</title>
    <link>${BASE}/stati</link>
    <atom:link href="${BASE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Разборы микрозаймов, карт и кредитов: переплата в рублях, ПСК, права заёмщика.</description>
    <language>ru</language>
    <lastBuildDate>${updated.toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, stale-while-revalidate=86400",
    },
  });
}
