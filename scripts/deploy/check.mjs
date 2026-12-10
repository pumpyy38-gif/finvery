import { Client } from "ssh2";

const HOST = "84.54.30.126";
const PASS = process.env.SSH_PASS;

const conn = new Client();
conn.on("ready", () => {
  const cmd = `cd /opt/finvery
PW=$(grep '^ADMIN_PASSWORD=' .env.production | cut -d= -f2-)
echo "password length: \${#PW}"
rm -f /root/fv-cookie.txt
curl -s -c /root/fv-cookie.txt -o /dev/null -w "login:%{http_code}\\n" -X POST --data-urlencode "password=$PW" http://127.0.0.1:3000/api/admin/login
curl -s -b /root/fv-cookie.txt -o /dev/null -w "api:%{http_code}\\n" http://127.0.0.1:3000/api/admin/offers
curl -s -b /root/fv-cookie.txt http://127.0.0.1:3000/api/admin/offers | head -c 80
echo
pm2 list | head -8
du -sh /opt/finvery/storage/db.json
rm -f /root/fv-cookie.txt`;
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
conn.connect({ host: HOST, username: "root", password: PASS, readyTimeout: 20000 });
