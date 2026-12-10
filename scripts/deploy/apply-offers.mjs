import fs from "node:fs";
import path from "node:path";
import { Client } from "ssh2";

const PASS = process.env.SSH_PASS;
const local = path.resolve("..", "..", "storage", "real-offers.json");

const conn = new Client();
conn.on("ready", () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;
    sftp.fastPut(local, "/opt/finvery/storage/real-offers.json", (e) => {
      if (e) throw e;
      const cmd = `cd /opt/finvery
node -e "
const fs=require('fs');
const db=JSON.parse(fs.readFileSync('storage/db.json','utf8'));
const real=JSON.parse(fs.readFileSync('storage/real-offers.json','utf8'));
const keepIds=new Set(real.map(o=>o.id));
const removed=db.offers.filter(o=>!keepIds.has(o.id)).map(o=>o.id);
const clicks={};
for (const [k,v] of Object.entries(db.clicks||{})) if (keepIds.has(k)) clicks[k]=v;
db.offers=real;
db.clicks=clicks;
db.updatedAt=new Date().toISOString();
fs.writeFileSync('storage/db.json', JSON.stringify(db,null,2));
console.log('removed:', removed.length, 'now:', db.offers.length);
"
echo "--- проверка"
curl -s -o /dev/null -w "home:%{http_code} " https://finvery.ru/
curl -s -o /dev/null -w "offer:%{http_code} " https://finvery.ru/offer/ekapusta
curl -s https://finvery.ru/offer/ekapusta | grep -o "еКапуста" | head -2
curl -s https://finvery.ru/zajmy | grep -o "Найдено [^<]*" | head -2
curl -s https://finvery.ru/go/finmoll -o /dev/null -w "go:%{http_code} -> %{redirect_url}\\n"`;
      conn.exec(cmd, (e2, stream) => {
        if (e2) throw e2;
        let out = "";
        stream.on("data", (d) => (out += d));
        stream.stderr.on("data", (d) => (out += d));
        stream.on("close", () => {
          console.log(out);
          conn.end();
        });
      });
    });
  });
});
conn.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
conn.connect({ host: "84.54.30.126", username: "root", password: PASS, readyTimeout: 20000 });
