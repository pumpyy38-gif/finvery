import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/sravnenie"],
      },
    ],
    sitemap: "https://finvery.ru/sitemap.xml",
    host: "https://finvery.ru",
  };
}
