import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Client } from "ssh2";

const HOST = process.env.SSH_HOST || "84.54.30.126";
const USER = process.env.SSH_USER || "root";
const PASS = process.env.SSH_PASS;
const APP_DIR = "/opt/finvery";
const TARBALL = path.resolve(process.cwd(), "..", "..", "app.tar.gz");

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || `Fv-${crypto.randomBytes(3).toString("hex")}!2026`;
const ADMIN_SECRET = crypto.randomBytes(24).toString("hex");

function exec(conn, cmd, { silent = false } = {}) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = "";
      stream.on("data", (d) => {
        out += d;
        if (!silent) process.stdout.write(d);
      });
      stream.stderr.on("data", (d) => {
        out += d;
        if (!silent) process.stderr.write(d);
      });
      stream.on("close", (code) => resolve({ code, out }));
    });
  });
}

function upload(conn, local, remote) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => {
      if (err) return reject(err);
      sftp.fastPut(local, remote, (e) => (e ? reject(e) : resolve()));
    });
  });
}

const SETUP = `
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get update -y >/dev/null
apt-get install -y nginx certbot python3-certbot-nginx curl ca-certificates tar >/dev/null
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  apt-get install -y nodejs >/dev/null
fi
node -v
if [ $(free -m | awk '/Swap:/{print $2}') -lt 1024 ]; then
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
free -m | awk '/Swap:/{print "swap MB: "$2}'
mkdir -p ${APP_DIR}/storage
`;

async function main() {
  const conn = new Client();
  await new Promise((resolve, reject) => {
    conn.on("ready", resolve).on("error", reject);
    conn.connect({ host: HOST, username: USER, password: PASS, readyTimeout: 30000 });
  });
  console.log("connected");

  console.log("=== установка пакетов ===");
  const setup = await exec(conn, SETUP);
  if (setup.code !== 0) throw new Error("setup failed: " + setup.code);

  console.log("=== загрузка кода ===");
  await upload(conn, TARBALL, `${APP_DIR}/app.tar.gz`);

  const env = `NODE_ENV=production
PORT=3000
ADMIN_PASSWORD=${ADMIN_PASSWORD}
ADMIN_SECRET=${ADMIN_SECRET}
DATA_DIR=${APP_DIR}/storage
`;
  fs.writeFileSync(path.join(process.cwd(), ".env.production.local"), env);
  await upload(conn, path.join(process.cwd(), ".env.production.local"), `${APP_DIR}/.env.production`);

  console.log("=== распаковка и сборка (2-4 минуты) ===");
  const build = await exec(
    conn,
    `set -e
cd ${APP_DIR}
tar -xzf app.tar.gz
rm -f app.tar.gz
npm ci --no-audit --no-fund
npm run build
npm i -g pm2 >/dev/null
pm2 delete finvery 2>/dev/null || true
pm2 start npm --name finvery -- start
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true
sleep 3
curl -s -o /dev/null -w "local http: %{http_code}\\n" http://127.0.0.1:3000/
`,
  );
  if (build.code !== 0) throw new Error("build failed");

  console.log("=== nginx ===");
  const nginxConf = `server {
  listen 80;
  listen [::]:80;
  server_name finvery.ru www.finvery.ru 84.54.30.126;

  client_max_body_size 20m;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
  }
}`;
  fs.writeFileSync(path.join(process.cwd(), "nginx-finvery.conf"), nginxConf);
  await upload(conn, path.join(process.cwd(), "nginx-finvery.conf"), "/etc/nginx/sites-available/finvery");
  await exec(
    conn,
    `ln -sf /etc/nginx/sites-available/finvery /etc/nginx/sites-enabled/finvery
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
curl -s -o /dev/null -w "nginx http: %{http_code}\\n" -H "Host: finvery.ru" http://127.0.0.1/`,
  );

  console.log("\n=== ГОТОВО ===");
  console.log("ADMIN_PASSWORD=" + ADMIN_PASSWORD);
  console.log("URL: http://" + HOST + "/admin");
  conn.end();
}

main().catch((e) => {
  console.error("DEPLOY ERROR:", e.message);
  process.exit(1);
});
