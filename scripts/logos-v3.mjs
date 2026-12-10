import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const MAP = {
  finmoll: 9024,
  ekapusta: 693,
  kviku: 1096,
  maxcredit: 9863,
  "dengi-srazu": 9659,
  bystrodengi: 8833,
  "srochno-dengi": 10523,
  finterra: 9273,
  "tbank-black": 487,
  "psb-keshbek": 9767,
  "tbank-credit": 1054,
  "alfa-100": 11401,
  "kreditnyj-doktor": 677,
};

const dir = path.resolve("public", "brand", "offers");
fs.mkdirSync(dir, { recursive: true });

async function iconPart(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const ch = info.channels;
  const isInk = (x, y) => {
    const i = (y * W + x) * ch;
    const a = ch === 4 ? data[i + 3] : 255;
    if (a < 20) return false;
    return data[i] < 240 || data[i + 1] < 240 || data[i + 2] < 240;
  };
  const cols = [];
  for (let x = 0; x < W; x++) {
    let n = 0;
    for (let y = 0; y < H; y += 2) if (isInk(x, y)) n++;
    cols.push(n);
  }
  const ink = cols.map((n) => n > 1);
  let start = ink.indexOf(true);
  let end = ink.lastIndexOf(true);
  if (start < 0) return buf;
  // ищем первый «пробел» шириной больше 6% ширины — граница иконки и текста
  let gapStart = -1;
  let run = 0;
  for (let x = start; x <= end; x++) {
    if (!ink[x]) {
      run++;
      if (gapStart < 0) gapStart = x;
    } else {
      if (run >= Math.max(4, Math.round(W * 0.05)) && gapStart > start) {
        return sharp(buf).extract({ left: start, top: 0, width: gapStart - start, height: H }).toBuffer();
      }
      run = 0;
      gapStart = -1;
    }
  }
  return buf;
}

for (const [slug, id] of Object.entries(MAP)) {
  const res = await fetch(`https://logo.s3lds.ru/offers/${id}/logo/`, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) {
    console.log(slug, "download failed", res.status);
    continue;
  }
  const raw = Buffer.from(await res.arrayBuffer());
  let part;
  try {
    part = await iconPart(raw);
  } catch (e) {
    part = raw;
    console.log(slug, "crop failed", e.message);
  }
  const out = await sharp(part)
    .resize(160, 160, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(dir, `${slug}.png`), out);
  const m = await sharp(out).metadata();
  console.log(slug, "ok", m.width, m.height, out.length);
}
