import { Client } from "ssh2";
const c = new Client();
const run = (cmd) =>
  new Promise((res, rej) => c.exec(cmd, (e, st) => {
    if (e) return rej(e);
    let out = "";
    st.on("data", (d) => (out += d));
    st.stderr.on("data", (d) => (out += d));
    st.on("close", () => res(out));
  }));

c.on("ready", async () => {
  await new Promise((res, rej) =>
    c.sftp((e, sftp) => {
      if (e) return rej(e);
      sftp.fastPut("C:/Users/wexqueze/Desktop/finvery/deploy/nginx-finvery.conf", "/tmp/finvery-site.conf", (er) => (er ? rej(er) : res()));
    }),
  );
  await new Promise((res, rej) =>
    c.sftp((e, sftp) => {
      if (e) return rej(e);
      sftp.fastPut("C:/Users/wexqueze/Desktop/finvery/deploy/finvery-limits.conf", "/tmp/finvery-limits.conf", (er) => (er ? rej(er) : res()));
    }),
  );

  const steps = [
    "cp /etc/nginx/sites-available/finvery /etc/nginx/sites-available/finvery.bak.$(date +%s)",
    "cp /etc/nginx/conf.d/finvery-limits.conf /etc/nginx/conf.d/finvery-limits.conf.bak.$(date +%s)",
    "cat /tmp/finvery-site.conf > /etc/nginx/sites-available/finvery",
    "cat /tmp/finvery-limits.conf > /etc/nginx/conf.d/finvery-limits.conf",
    "nginx -t",
    "systemctl reload nginx && echo reloaded",
    "grep -n 'limit_req\\|limit_conn' /etc/nginx/sites-available/finvery | head -8",
  ];
  for (const cmd of steps) {
    const out = (await run(cmd)).trim();
    console.log("$", cmd, "\n", out.slice(0, 600), "\n");
  }
  c.end();
});
c.on("error", (e) => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
