import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    return [
      // старые адреса сайта — сохраняем ссылочный вес
      { source: "/catalog", destination: "/zajmy", permanent: true },
      { source: "/catalog/:path*", destination: "/zajmy", permanent: true },
      { source: "/product-category/kreditnye-karty", destination: "/karty/kreditnye", permanent: true },
      { source: "/product-category/debetovye-karty", destination: "/karty/debetovye", permanent: true },
      { source: "/product-category/:path*", destination: "/zajmy", permanent: true },
      { source: "/product/:path*", destination: "/zajmy", permanent: true },
      { source: "/shop/:path*", destination: "/zajmy", permanent: true },
      { source: "/category/:path*", destination: "/zajmy", permanent: true },
      { source: "/mfo/:path*", destination: "/zajmy", permanent: true },
      { source: "/feed", destination: "/sitemap.xml", permanent: true },
      { source: "/feed/", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/wp-login.php", destination: "/", permanent: true },
      { source: "/wp-admin/:path*", destination: "/", permanent: true },
      { source: "/xmlrpc.php", destination: "/", permanent: true },
      // дубли статей: короткий вариант склеен с полным, чтобы страницы не конкурировали
      { source: "/stati/chto-takoe-psk", destination: "/stati/chto-takoe-psk-i-pochemu-ona-bolshe-stavki", permanent: true },
      { source: "/stati/kak-chitat-dogovor-zajma", destination: "/stati/kak-chitat-dogovor-zajma-12-punktov", permanent: true },
      { source: "/stati/karta-ili-mikrozajm", destination: "/stati/kreditnaya-karta-ili-mikrozajm", permanent: true },
      { source: "/stati/chto-delat-pri-prosrochke", destination: "/stati/prosrochka-pervye-7-dnej", permanent: true },
      { source: "/stati/zajm-dlya-ip-i-samozanyatyh", destination: "/stati/zajm-samozanyatomu-i-ip", permanent: true },
      { source: "/stati/kreditnaya-istoriya", destination: "/stati/kak-proverit-kreditnuyu-istoriyu", permanent: true },
    ];
  },
};

export default nextConfig;
