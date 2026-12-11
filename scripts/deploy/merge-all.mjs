import fs from "node:fs";

const dbPath = "/opt/finvery/storage/db.json";
const addPath = "/opt/finvery/storage/new-offers-all.json";

const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const add = JSON.parse(fs.readFileSync(addPath, "utf8"));

const ids = new Set(db.offers.map((o) => o.id));
let added = 0;
for (const o of add) {
  if (ids.has(o.id)) continue;
  if (o.logoUrl && !fs.existsSync(`/opt/finvery/public${o.logoUrl}`)) delete o.logoUrl;
  db.offers.push(o);
  ids.add(o.id);
  added++;
}

for (const o of db.offers) {
  const p = `/opt/finvery/public/brand/offers/${o.id}.png`;
  if (fs.existsSync(p)) o.logoUrl = `/brand/offers/${o.id}.png`;
}

db.updatedAt = new Date().toISOString();
fs.copyFileSync(dbPath, dbPath + ".bak3");
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

const by = {};
for (const o of db.offers) by[o.type] = (by[o.type] || 0) + 1;
console.log(JSON.stringify({ added, total: db.offers.length, by }));
