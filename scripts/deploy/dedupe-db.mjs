import fs from "node:fs";

const dbPath = "/opt/finvery/storage/db.json";
const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

function brandKey(name) {
  let s = String(name).toLowerCase();
  s = s.replace(/\([^)]*\)/g, " ");
  s = s.split(/\s[—–-]\s/)[0];
  s = s.replace(/\b(виртуальная карта|кредитная карта|дебетовая карта|карта|vip|new|online|повторным клиентам)\b/g, " ");
  return s.replace(/\s+/g, " ").trim();
}

function score(o) {
  let s = 0;
  if (o.rating) s += 3;
  if (o.regNumber) s += 2;
  if (o.logoUrl && fs.existsSync(`/opt/finvery/public${o.logoUrl}`)) s += 3;
  if (o.about && o.about.length > 60) s += 1;
  if (o.inn) s += 1;
  s += Math.min(o.amountMax || 0, 1000000) / 1000000;
  return s;
}

const groups = new Map();
for (const o of db.offers) {
  const key = `${o.type}|${brandKey(o.name)}`;
  const prev = groups.get(key);
  if (!prev || score(o) > score(prev)) groups.set(key, o);
}

const keep = new Set([...groups.values()].map((o) => o.id));
const removed = db.offers.filter((o) => !keep.has(o.id));

db.offers = db.offers.filter((o) => keep.has(o.id));
for (const o of removed) delete db.clicks[o.id];
db.updatedAt = new Date().toISOString();

fs.copyFileSync(dbPath, dbPath + ".bak-dedupe");
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

const by = {};
for (const o of db.offers) by[o.type] = (by[o.type] || 0) + 1;
console.log(JSON.stringify({ removed: removed.length, total: db.offers.length, by, removedNames: removed.map((o) => o.name) }));
