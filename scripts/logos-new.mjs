import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const map = JSON.parse(fs.readFileSync("storage/new-offers-map.json", "utf8"));
const dir = path.resolve("public", "brand", "offers");
fs.mkdirSync(dir, { recursive: true });

for (const [slug, id] of Object.entries(map)) {
  const res = await fetch(`https://logo.s3lds.ru/offers/${id}/logo/`, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) {
    console.log(slug, "fail", res.status);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const out = await sharp(buf)
    .resize(160, 160, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(dir, `${slug}.png`), out);
  console.log(slug, "ok", out.length);
}
