import { BASE, collectionEntries, offerEntries, articleEntries, contentEntries } from "@/lib/sitemap-data";

export const dynamic = "force-dynamic";

export function GET() {
  const now = new Date().toISOString();
  const groups: { path: string; items: number }[] = [
    { path: "/sitemap-offers.xml", items: offerEntries().length },
    { path: "/sitemap-collections.xml", items: collectionEntries().length },
    { path: "/sitemap-content.xml", items: contentEntries().length + articleEntries().length },
  ];
  const body = groups
    .map((g) => `<sitemap><loc>${BASE}${g.path}</loc><lastmod>${now}</lastmod></sitemap>`)
    .join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>` +
      `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</sitemapindex>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=1800" } },
  );
}
