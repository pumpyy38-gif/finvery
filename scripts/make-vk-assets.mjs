import sharp from "sharp";
import fs from "node:fs";

const out = "C:/Users/wexqueze/Desktop/finvery-соцсети/вк";
fs.mkdirSync(out, { recursive: true });
const font = "Segoe UI, Arial, sans-serif";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- Обложка 1590×400 (ключевое — в верхних 200 px, мобильная обрезка) ----------
const cover = `<svg width="1590" height="400" viewBox="0 0 1590 400" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#12122B"/><stop offset="0.55" stop-color="#1E1B4B"/><stop offset="1" stop-color="#312E81"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8B5CF6"/><stop offset="1" stop-color="#22D3EE"/>
    </linearGradient>
  </defs>
  <rect width="1590" height="400" fill="url(#bg)"/>
  <circle cx="1450" cy="60" r="200" fill="#8B5CF6" opacity="0.18"/>
  <circle cx="1360" cy="360" r="170" fill="#22D3EE" opacity="0.12"/>
  <rect x="0" y="0" width="1590" height="8" fill="url(#accent)"/>

  <g transform="translate(80,42)">
    <rect width="64" height="64" rx="16" fill="#6D4AFF"/>
    <text x="32" y="47" text-anchor="middle" font-family="${font}" font-size="38" font-weight="800" fill="#fff">F</text>
  </g>
  <text x="162" y="72" font-family="${font}" font-size="30" font-weight="800" fill="#FFFFFF">Finvery</text>
  <text x="162" y="102" font-family="${font}" font-size="18" font-weight="600" fill="#A5B4FC">займы и карты без мелкого шрифта</text>

  <text x="80" y="172" font-family="${font}" font-size="46" font-weight="800" fill="#FFFFFF">Переплата в рублях, а не «ставка от»</text>

  <g transform="translate(1150,138)">
    <rect x="0" y="0" width="330" height="54" rx="16" fill="#6D4AFF"/>
    <text x="165" y="36" text-anchor="middle" font-family="${font}" font-size="23" font-weight="700" fill="#fff">Сравнить на finvery.ru</text>
  </g>

  <text x="80" y="316" font-family="${font}" font-size="26" font-weight="600" fill="#C7D2FE">70+ МФО и банков: реестр ЦБ, ПСК и срок — сравнение за 60 секунд</text>
  <text x="80" y="352" font-family="${font}" font-size="18" font-weight="600" fill="#7F8EA8">18+ · решение принимает кредитор, одобрение не гарантировано</text>
</svg>`;

// ---------- Пункты меню 376×256 ----------
function menuTile({ title, subtitle, color, icon }) {
  return `<svg width="376" height="256" viewBox="0 0 376 256" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#111827"/>
  </linearGradient></defs>
  <rect width="376" height="256" fill="url(#g)"/>
  <circle cx="320" cy="40" r="90" fill="#ffffff" opacity="0.10"/>
  <text x="32" y="86" font-family="${font}" font-size="42" font-weight="800" fill="#ffffff">${esc(icon)}</text>
  <text x="32" y="160" font-family="${font}" font-size="30" font-weight="800" fill="#ffffff">${esc(title)}</text>
  <text x="32" y="196" font-family="${font}" font-size="18" font-weight="600" fill="#E5E7EB">${esc(subtitle)}</text>
</svg>`;
}

const items = [
  { file: "menu-zajmy.png", title: "Займы", subtitle: "70+ МФО по переплате", color: "#4F46E5", icon: "₽" },
  { file: "menu-karty.png", title: "Карты", subtitle: "дебетовые и кредитные", color: "#0E7490", icon: "▭" },
  { file: "menu-kredity.png", title: "Кредиты", subtitle: "банки и ставки", color: "#065F46", icon: "⌂" },
  { file: "menu-stati.png", title: "Статьи", subtitle: "разборы без воды", color: "#7C2D12", icon: "✓" },
];

const jobs = [
  ["cover-vk.png", cover],
  ...items.map((i) => [i.file, menuTile(i)]),
];

for (const [file, svg] of jobs) {
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  fs.writeFileSync(`${out}/${file}`, png);
  console.log(file, png.length);
}

// аватар 400×400 из готового
await sharp("C:/Users/wexqueze/Desktop/finvery-соцсети/avatar-final.png")
  .resize(400, 400)
  .png()
  .toFile(`${out}/avatar-400.png`);
console.log("avatar-400.png ok");
