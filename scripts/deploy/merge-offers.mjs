import fs from "node:fs";

const dbPath = "/opt/finvery/storage/db.json";
const newPath = "/opt/finvery/storage/new-offers.json";

const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const add = JSON.parse(fs.readFileSync(newPath, "utf8"));

const ids = new Set(db.offers.map((o) => o.id));
let added = 0;
for (const o of add) {
  if (ids.has(o.id)) continue;
  db.offers.push(o);
  ids.add(o.id);
  added++;
}

// логотипы: если файл есть в public, ставим путь
for (const o of db.offers) {
  const p = `/opt/finvery/public/brand/offers/${o.id}.png`;
  if (fs.existsSync(p) && !o.logoUrl) o.logoUrl = `/brand/offers/${o.id}.png`;
}

db.updatedAt = new Date().toISOString();
fs.copyFileSync(dbPath, dbPath + ".bak");
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log(JSON.stringify({ added, total: db.offers.length }));
