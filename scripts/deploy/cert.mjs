import { Client } from "ssh2";

const PASS = process.env.SSH_PASS;
const conn = new Client();
conn.on("ready", () => {
  const cmd = `set -e
certbot --nginx -d finvery.ru --redirect --agree-tos -m hello@finvery.ru -n 2>&1 | tail -15
echo "--- nginx test"
nginx -t 2>&1 | tail -2
systemctl reload nginx
echo "--- checks"
curl -s -o /dev/null -w "https finvery.ru: %{http_code}\\n" https://finvery.ru/
curl -s -o /dev/null -w "https www: %{http_code}\\n" https://www.finvery.ru/
curl -s -o /dev/null -w "http redirect: %{http_code} -> %{redirect_url}\\n" http://finvery.ru/
curl -s -o /dev/null -w "admin https: %{http_code}\\n" https://finvery.ru/admin/login
certbot certificates 2>/dev/null | grep -E "Certificate Name|Domains|Expiry" | head -6
echo "--- renew timer"
systemctl list-timers | grep -i certbot | head -2 || true`;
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
