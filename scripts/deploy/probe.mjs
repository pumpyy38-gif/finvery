import { Client } from "ssh2";

const HOST = process.env.SSH_HOST || "84.54.30.126";
const USER = process.env.SSH_USER || "root";
const PASS = process.env.SSH_PASS;

const CMDS = [
  "uname -a",
  "cat /etc/os-release | head -3",
  "node -v || echo NO_NODE",
  "npm -v || echo NO_NPM",
  "nginx -v 2>&1 || echo NO_NGINX",
  "docker -v || echo NO_DOCKER",
  "pm2 -v || echo NO_PM2",
  "free -m | head -2",
  "df -h / | tail -1",
  "ls /opt",
  "ss -tlnp | head -10",
];

const conn = new Client();
conn.on("ready", () => {
  console.log("CONNECTED");
  let i = 0;
  const next = () => {
    if (i >= CMDS.length) {
      conn.end();
      return;
    }
    const cmd = CMDS[i++];
    conn.exec(cmd, (err, stream) => {
      if (err) {
        console.log("ERR", cmd, err.message);
        next();
        return;
      }
      let out = "";
      stream.on("data", (d) => (out += d));
      stream.stderr.on("data", (d) => (out += d));
      stream.on("close", () => {
        console.log(`\n$ ${cmd}\n${out.trim()}`);
        next();
      });
    });
  };
  next();
});
conn.on("error", (e) => console.error("CONN_ERROR", e.message));
conn.connect({ host: HOST, username: USER, password: PASS, readyTimeout: 20000 });
