import fs from "node:fs";

const p = "/opt/finvery/storage/db.json";
const db = JSON.parse(fs.readFileSync(p, "utf8"));
const o = db.offers.find((x) => x.id === "ekapusta");
if (!o) {
  console.log("ekapusta not found");
  process.exit(1);
}
o.amountMax = 49900;
o.termMin = 1;
o.termMax = 32;
o.rateDayMax = 0.8;
o.rateDayCalc = 0.8;
o.highlights = ["До 49 900 ₽", "Срок 1–32 дня", "Первый займ под 0%"];
o.tagline = "До 49 900 ₽ на срок до 32 дней";
o.updatedAt = new Date().toISOString().slice(0, 10);
fs.copyFileSync(p, p + ".bak2");
fs.writeFileSync(p, JSON.stringify(db, null, 2));
console.log(JSON.stringify({ id: o.id, amountMax: o.amountMax, termMin: o.termMin, termMax: o.termMax, rate: o.rateDayMax }));
