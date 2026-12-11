import { Client } from "ssh2";
import path from "node:path";
import os from "node:os";

const src = path.join(os.tmpdir(), "finvery-src.tgz");

const c = new Client();
const run = (cmd) =>
  new Promise((resolve, reject) => {
    c.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = "";
      stream.on("data", (d) => (out += d));
      stream.stderr.on("data", (d) => (out += d));
      stream.on("close", (code) => resolve({ code, out }));
    });
  });

c.on("ready", async () => {
  try {
    await new Promise((resolve, reject) =>
      c.sftp((err, sftp) => {
        if (err) return reject(err);
        sftp.fastPut(src, "/tmp/finvery-src.tgz", (e) => (e ? reject(e) : resolve()));
      }),
    );
    console.log("uploaded");

    const extract = await run("cd /opt/finvery && tar -xzf /tmp/finvery-src.tgz && rm -f /tmp/finvery-src.tgz && ls app | head -3");
    console.log("extract:", extract.code, extract.out.trim());

    const build = await run("cd /opt/finvery && npm run build 2>&1 | tail -5");
    console.log("build:", build.code, build.out.trim().slice(-400));

    const restart = await run("pm2 restart finvery --update-env >/dev/null 2>&1; sleep 3; curl -s -o /dev/null -w 'http %{http_code}' http://127.0.0.1:3000/");
    console.log("restart:", restart.out.trim());
    c.end();
  } catch (e) {
    console.error("ERR", e.message);
    c.end();
    process.exit(1);
  }
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
