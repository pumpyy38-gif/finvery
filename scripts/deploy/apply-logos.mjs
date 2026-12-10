import { Client } from "ssh2";

const PASS = process.env.SSH_PASS;
const conn = new Client();
conn.on("ready", () => {
  const cmd = `cd /opt/finvery
node -e "
const fs=require('fs');
const db=JSON.parse(fs.readFileSync('storage/db.json','utf8'));
let n=0;
for (const o of db.offers) {
  const p='public/brand/offers/'+o.id+'.png';
  if (fs.existsSync(p)) { o.logoUrl='/brand/offers/'+o.id+'.png'; n++; }
}
db.updatedAt=new Date().toISOString();
fs.writeFileSync('storage/db.json', JSON.stringify(db,null,2));
console.log('logos set:', n, 'of', db.offers.length);
"
ls public/brand/offers | wc -l
curl -s https://finvery.ru/offer/ekapusta | grep -o "brand/offers/[a-z-]*\\.png" | head -2
echo "--- status"
curl -s -o /dev/null -w "home:%{http_code} " https://finvery.ru/
curl -s -o /dev/null -w "logo:%{http_code}\\n" https://finvery.ru/brand/offers/ekapusta.png`;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let out = "";
    stream.on("data", (d) => (out += d));
    stream.stderr.on("data", (d) => (out += d));
    stream.on("close", () => {
      console.log(out);
      conn.end();
    });
  });
});
conn.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
conn.connect({ host: "84.54.30.126", username: "root", password: PASS, readyTimeout: 20000 });
