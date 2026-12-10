import fs from "node:fs";
import { Client } from "ssh2";

const HOST = process.env.SSH_HOST || "84.54.30.126";
const USER = process.env.SSH_USER || "root";
const PASS = process.env.SSH_PASS;
const PUB = fs.readFileSync(new URL("./deploy_key.pub", import.meta.url), "utf8").trim();

const conn = new Client();
conn.on("ready", () => {
  const cmd = `mkdir -p /root/.ssh && chmod 700 /root/.ssh && touch /root/.ssh/authorized_keys && chmod 600 /root/.ssh/authorized_keys && grep -qF '${PUB}' /root/.ssh/authorized_keys || echo '${PUB}' >> /root/.ssh/authorized_keys; wc -l < /root/.ssh/authorized_keys`;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let out = "";
    stream.on("data", (d) => (out += d));
    stream.stderr.on("data", (d) => (out += d));
    stream.on("close", () => {
      console.log("authorized_keys lines:", out.trim());
      conn.end();
    });
  });
});
conn.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
conn.connect({ host: HOST, username: USER, password: PASS, readyTimeout: 20000 });
