import fs from "node:fs";

const dbPath = "/opt/finvery/storage/db.json";
const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

// Алистар (offer_id 11863) отсутствует в кабинете Leads.su — ссылка не из аккаунта.
const missing = db.offers.find((o) => o.id === "alistar");
if (missing && missing.published !== false) {
  missing.published = false;
  fs.copyFileSync(dbPath, dbPath + ".bak-unpublish");
  db.updatedAt = new Date().toISOString();
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
  console.log("снят с публикации:", missing.id, missing.name, missing.offerUrl);
} else {
  console.log("нечего менять", missing ? missing.published : "нет оффера");
}
