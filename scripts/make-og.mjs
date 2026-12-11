import sharp from "sharp";
import fs from "node:fs";

const font = "Segoe UI, Arial, Helvetica, sans-serif";
const outDir = "public/brand";
const packDir = "C:/Users/wexqueze/Desktop/finvery-соцсети";
fs.mkdirSync(packDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Разбивает заголовок на строки по ~24 символа. */
function wrap(text, max = 24) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > max) {
      if (line) lines.push(line.trim());
      line = w;
    } else {
      line = (line + " " + w).trim();
    }
  }
  if (line) lines.push(line.trim());
  return lines.slice(0, 3);
}

function svg({ title, kicker, accent = "#4F46E5" }) {
  const lines = wrap(title);
  const titleSvg = lines
    .map(
      (l, i) =>
        `<text x="80" y="${300 + i * 86}" font-family="${font}" font-size="74" font-weight="800" fill="#0C1220">${esc(l)}</text>`,
    )
    .join("");

  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7F8FB"/>
      <stop offset="1" stop-color="#EEF0FF"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${accent}"/>
      <stop offset="1" stop-color="#7C6CF6"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1080" cy="90" r="220" fill="${accent}" opacity="0.07"/>
  <circle cx="120" cy="600" r="180" fill="${accent}" opacity="0.06"/>
  <rect x="0" y="0" width="1200" height="10" fill="url(#bar)"/>
  <g transform="translate(80,64)">
    <rect width="52" height="52" rx="14" fill="${accent}"/>
    <text x="26" y="37" text-anchor="middle" font-family="${font}" font-size="30" font-weight="800" fill="#fff">F</text>
    <text x="68" y="36" font-family="${font}" font-size="32" font-weight="800" fill="#0C1220">Finvery</text>
  </g>
  <text x="80" y="196" font-family="${font}" font-size="30" font-weight="700" fill="${accent}">${esc(kicker)}</text>
  ${titleSvg}
  <text x="80" y="560" font-family="${font}" font-size="30" font-weight="600" fill="#5B6478">finvery.ru — переплата в рублях, а не «ставка от»</text>
</svg>`;
}

const covers = [
  { file: "og.png", kicker: "СРАВНЕНИЕ ЗАЙМОВ 2026", title: "Займы онлайн на карту: переплата в рублях" },
  { file: "dzen-1.png", kicker: "ДЗЕН · РАЗБОР", title: "Займ или кредит: где теряются деньги" },
  { file: "dzen-2.png", kicker: "ДЗЕН · ПРАКТИКА", title: "Просрочка: что делать в первый день" },
  { file: "dzen-3.png", kicker: "ДЗЕН · ПРОВЕРКА", title: "Как проверить МФО за три минуты" },
  { file: "dzen-4.png", kicker: "ДЗЕН · ИНСТРУКЦИЯ", title: "Как читать договор займа" },
  { file: "dzen-5.png", kicker: "ДЗЕН · КРЕДИТНАЯ ИСТОРИЯ", title: "Что в вашей кредитной истории" },
  { file: "dzen-6.png", kicker: "ДЗЕН · СРАВНЕНИЕ", title: "Займ на 7 дней или на 30: считаем" },
];

for (const c of covers) {
  const buf = Buffer.from(svg(c));
  const png = await sharp(buf).png().toBuffer();
  fs.writeFileSync(`${outDir}/${c.file}`, png);
  fs.writeFileSync(`${packDir}/${c.file}`, png);
  console.log(c.file, Math.round(png.length / 1024) + "KB");
}
