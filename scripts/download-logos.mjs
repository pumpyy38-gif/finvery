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

for (const [slug, id] of Object.entries(MAP)) {
  const url = `https://logo.s3lds.ru/offers/${id}/logo/`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) {
    console.log(slug, "download failed", res.status);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const out = path.join(dir, `${slug}.png`);
  try {
    await sharp(buf).resize(160, 160, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile(out);
    console.log(slug, "ok", fs.statSync(out).size);
  } catch (e) {
    console.log(slug, "sharp failed", e.message);
  }
}
