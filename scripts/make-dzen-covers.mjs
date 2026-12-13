import sharp from "sharp";
import fs from "node:fs";

const font = "Segoe UI, Arial, Helvetica, sans-serif";
const outDir = "C:/Users/wexqueze/Desktop/finvery-соцсети/обложки";
fs.mkdirSync(outDir, { recursive: true });

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function wrap(text, max = 22) {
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

function svg({ title, kicker, accent = "#4F46E5", size = 74 }) {
  const lines = wrap(title);
  const startY = lines.length === 3 ? 300 : lines.length === 2 ? 320 : 350;
  const titleSvg = lines
    .map((l, i) => `<text x="80" y="${startY + i * (size + 12)}" font-family="${font}" font-size="${size}" font-weight="800" fill="#0C1220">${esc(l)}</text>`)
    .join("");
  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7F8FB"/><stop offset="1" stop-color="#EEF0FF"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="#7C6CF6"/>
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
  { file: "cover-01.png", kicker: "ДЗЕН · РАЗБОР", title: "Займ или кредит: где теряются деньги" },
  { file: "cover-02.png", kicker: "ДЗЕН · ПРАКТИКА", title: "Просрочка: что делать в первый день" },
  { file: "cover-03.png", kicker: "ДЗЕН · ПРОВЕРКА", title: "Как проверить МФО за три минуты" },
  { file: "cover-04.png", kicker: "ДЗЕН · ИНСТРУКЦИЯ", title: "Как читать договор займа: 8 пунктов" },
  { file: "cover-05.png", kicker: "ДЗЕН · СРАВНЕНИЕ", title: "Займ на 7 дней или на 30: считаем разницу" },
  { file: "cover-06.png", kicker: "ДЗЕН · МАРКЕТИНГ", title: "Займ под 0% на первый раз: где подвох", accent: "#0E9F6E" },
  { file: "cover-07.png", kicker: "ДЗЕН · ОТКАЗЫ", title: "Отказали в займе: 7 причин", accent: "#C2410C" },
  { file: "cover-08.png", kicker: "ДЗЕН · КРЕДИТНАЯ ИСТОРИЯ", title: "Как исправить кредитную историю: пошагово" },
  { file: "cover-09.png", kicker: "ДЗЕН · САМОЗАНЯТЫМ", title: "Займ самозанятым и ИП в 2026", accent: "#0F766E" },
  { file: "cover-10.png", kicker: "ДЗЕН · РАСЧЁТ", title: "Переплата по займу: как посчитать за минуту" },
  { file: "cover-11.png", kicker: "ДЗЕН · ДО ЗАРПЛАТЫ", title: "Займ до зарплаты: как не попасть в кабалу", accent: "#B91C1C" },
  { file: "cover-12.png", kicker: "ДЗЕН · ЭКОНОМИЯ", title: "Досрочное погашение займа: как сэкономить", accent: "#047857" },
  { file: "cover-13.png", kicker: "ДЗЕН · СРАВНЕНИЕ", title: "Кредитная карта или микрозайм: что дешевле" },
  { file: "cover-14.png", kicker: "ДЗЕН · ЖИЗНЕННЫЕ СИТУАЦИИ", title: "Займ на лечение: где взять деньги" },
  { file: "cover-15.png", kicker: "ДЗЕН · ИНСТРУКЦИЯ", title: "Как выбрать МФО по переплате: 4 шага", accent: "#1D4ED8" },
  { file: "cover-16.png", kicker: "ДЗЕН · ПЛОХАЯ КИ", title: "Займ с плохой кредитной историей", accent: "#B91C1C" },
  { file: "cover-17.png", kicker: "ДЗЕН · ДОЛГИ", title: "Сколько займов можно брать одновременно", accent: "#7C2D12" },
  { file: "cover-18.png", kicker: "ДЗЕН · ПРАВА", title: "Коллекторы: что можно и что нельзя", accent: "#1E3A8A" },
  { file: "cover-19.png", kicker: "ДЗЕН · СРАВНЕНИЕ", title: "Рассрочка или займ: что дешевле", accent: "#0F766E" },
  { file: "cover-21.png", kicker: "ДЗЕН · РАЗБОР МФО", title: "Займер: займ под 0% на первый раз", accent: "#4338CA" },
  { file: "cover-22.png", kicker: "ДЗЕН · РАЗБОР МФО", title: "Credit7: до 30 000 ₽ на короткий срок", accent: "#0F766E" },
  { file: "cover-23.png", kicker: "ДЗЕН · РАЗБОР МФО", title: "Альфа Деньги: до 100 000 ₽", accent: "#B91C1C" },
  { file: "cover-24.png", kicker: "ДЗЕН · ПРАКТИКА", title: "Три ошибки, из-за которых займ дороже", accent: "#1D4ED8" },
  { file: "cover-20.png", kicker: "ДЗЕН · ПЛАН", title: "Как выйти из долговой спирали за 3 месяца", accent: "#065F46" },
];

for (const c of covers) {
  const png = await sharp(Buffer.from(svg(c))).png().toBuffer();
  fs.writeFileSync(`${outDir}/${c.file}`, png);
  console.log(c.file, png.length);
}
