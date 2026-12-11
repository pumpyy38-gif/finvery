import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const map = JSON.parse(fs.readFileSync("storage/new-offers-all-map.json", "utf8"));
const dir = path.resolve("public", "brand", "offers");
fs.mkdirSync(dir, { recursive: true });

const entries = Object.entries(map);
let ok = 0;
let fail = 0;
for (const [slug, id] of entries) {
  try {
    const res = await fetch(`https://logo.s3lds.ru/offers/${id}/logo/`, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) {
      fail++;
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const out = await sharp(buf)
      .resize(160, 160, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toBuffer();
    fs.writeFileSync(path.join(dir, `${slug}.png`), out);
    ok++;
  } catch {
    fail++;
  }
}
console.log(JSON.stringify({ total: entries.length, ok, fail }));
