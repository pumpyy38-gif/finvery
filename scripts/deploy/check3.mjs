import { Client } from "ssh2";

const PASS = process.env.SSH_PASS;
const conn = new Client();
conn.on("ready", () => {
  const cmd = `cd /opt/finvery
PW=$(grep '^ADMIN_PASSWORD=' .env.production | cut -d= -f2-)
rm -f /root/fv.txt
curl -s -c /root/fv.txt -o /dev/null -X POST --data-urlencode "password=$PW" https://finvery.ru/api/admin/login
echo -n "admin api: "; curl -s -b /root/fv.txt -o /dev/null -w "%{http_code}\\n" https://finvery.ru/api/admin/offers
echo -n "admin offers page: "; curl -s -b /root/fv.txt -o /root/p.html -w "%{http_code}\\n" https://finvery.ru/admin/offers
echo -n "go redirect: "; curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\\n" https://finvery.ru/go/finbox
echo -n "sitemap: "; curl -s -o /dev/null -w "%{http_code}\\n" https://finvery.ru/sitemap.xml
echo -n "robots: "; curl -s -o /dev/null -w "%{http_code}\\n" https://finvery.ru/robots.txt
echo -n "https header: "; curl -s -o /dev/null -w "%{http_code} %{http_version}\\n" https://finvery.ru/
rm -f /root/fv.txt /root/p.html`;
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
