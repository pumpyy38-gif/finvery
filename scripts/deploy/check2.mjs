import { Client } from "ssh2";

const PASS = process.env.SSH_PASS;
const conn = new Client();
conn.on("ready", () => {
  const cmd = `cd /opt/finvery
PW=$(grep '^ADMIN_PASSWORD=' .env.production | cut -d= -f2-)
rm -f /root/fv.txt
curl -s -c /root/fv.txt -o /dev/null -X POST --data-urlencode "password=$PW" http://127.0.0.1:3000/api/admin/login
for p in /admin /admin/offers /admin/offers/new /admin/articles; do
  code=$(curl -s -b /root/fv.txt -o /root/page.html -w "%{http_code}" http://127.0.0.1:3000$p)
  err=$(grep -c "Application error" /root/page.html || true)
  echo "$p -> $code (errors: $err)"
done
curl -s -b /root/fv.txt http://127.0.0.1:3000/admin/offers/new | grep -o "Новое предложение" | head -1
pm2 list | grep finvery
rm -f /root/fv.txt /root/page.html`;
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
