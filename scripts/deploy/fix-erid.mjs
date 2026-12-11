import fs from "node:fs";

const dbPath = "/opt/finvery/storage/db.json";
const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

// актуальные партнёрские ссылки из кабинета Leads.su (API, токен вебмастера)
const FRESH = {
  celevye: "https://trackfox.ru/aff_c?offer_id=10383&mode=view&erid=2W5zFK7MTCW",
  zaymigo: "https://trackfox.ru/aff_c?offer_id=899&mode=view&erid=2W5zFHYvYVQ",
};

let changed = 0;
for (const offer of db.offers) {
  const fresh = FRESH[offer.id];
  if (fresh && offer.offerUrl !== fresh) {
    console.log(offer.id, "было:", offer.offerUrl, "→ стало:", fresh);
    offer.offerUrl = fresh;
    changed++;
  }
}

if (changed) {
  fs.copyFileSync(dbPath, dbPath + ".bak-erid");
  db.updatedAt = new Date().toISOString();
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}
console.log(JSON.stringify({ changed, total: db.offers.length }));
