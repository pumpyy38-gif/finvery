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
  const res = await fetch(`https://logo.s3lds.ru/offers/${id}/logo/`, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) {
    console.log(slug, "download failed", res.status);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(buf).metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  let out;
  if (w > 0 && h > 0 && w / h > 1.25) {
    const side = Math.min(w, h);
    out = await sharp(buf)
      .extract({ left: 0, top: 0, width: side, height: h })
      .resize(160, 160, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toBuffer();
  } else {
    out = await sharp(buf)
      .resize(160, 160, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toBuffer();
  }
  fs.writeFileSync(path.join(dir, `${slug}.png`), out);
  console.log(slug, "ok", `${w}x${h}`, out.length);
}
