import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { Client } from "ssh2";

const HOST = "84.54.30.126";
const APP_DIR = "/opt/finvery";
const ROOT = "C:/Users/wexqueze/Desktop/finvery";
const TARBALL = path.join(ROOT, "app.tar.gz");

// архив уже собран: git archive --format=tar.gz -o app.tar.gz HEAD
console.log("tarball", (fs.statSync(TARBALL).size / 1024 / 1024).toFixed(1), "MB");

const c = new Client();
const exec = (cmd) =>
  new Promise((resolve, reject) => {
    c.exec(cmd, (err, st) => {
      if (err) return reject(err);
      let out = "";
      st.on("data", (d) => {
        out += d;
        process.stdout.write(d);
      });
      st.stderr.on("data", (d) => {
        out += d;
        process.stderr.write(d);
      });
      st.on("close", (code) => resolve({ code, out }));
    });
  });

c.on("ready", () => {
  c.sftp((err, sftp) => {
    if (err) throw err;
    sftp.fastPut(TARBALL, `${APP_DIR}/app.tar.gz`, async (e) => {
      if (e) throw e;
      const r = await exec(
        `set -e
cd ${APP_DIR}
cp -f .env.production .env.production.bak 2>/dev/null || true
tar -xzf app.tar.gz
rm -f app.tar.gz
npm ci --no-audit --no-fund >/dev/null 2>&1 || npm install --no-audit --no-fund
npm run build
pm2 restart finvery
sleep 4
curl -s -o /dev/null -w "local http: %{http_code}\\n" http://127.0.0.1:3000/zajmy
`,
      );
      console.log("exit", r.code);
      c.end();
    });
  });
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: HOST, username: "root", password: process.env.SSH_PASS, readyTimeout: 30000 });
