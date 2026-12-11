import fs from "node:fs";

const dbPath = "/opt/finvery/storage/db.json";
const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

// Время решения из материалов самих кредиторов (Leads.su, extendedFields/description)
const MINUTES = {
  "dengi-srazu": 5,
  finterra: 15,
  snapcredit: 15,
  vozmika: 15,
  credit7: 5,
  migom: 5,
  fin5: 7,
  "mikrozajm-micro": 20,
  veb: 5,
  "alfa-2": 5,
  lajk: 5,
  "yukki-2": 5,
  greenmoney: 15,
  platiza: 15,
};

let changed = 0;
for (const offer of db.offers) {
  const minutes = MINUTES[offer.id];
  if (minutes && offer.decisionMinutes !== minutes) {
    offer.decisionMinutes = minutes;
    changed++;
  }
}
db.updatedAt = new Date().toISOString();
fs.copyFileSync(dbPath, dbPath + ".bak-minutes");
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log(JSON.stringify({ changed, total: db.offers.length }));
