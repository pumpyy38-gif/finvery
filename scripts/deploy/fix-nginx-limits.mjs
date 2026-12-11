import { Client } from "ssh2";

const files = [
  ["C:/Users/wexqueze/Desktop/finvery/deploy/nginx-finvery.conf", "/etc/nginx/sites-available/finvery.new"],
  ["C:/Users/wexqueze/Desktop/finvery/deploy/finvery-limits.conf", "/etc/nginx/conf.d/finvery-limits.conf"],
];

const c = new Client();
c.on("ready", () => {
  c.sftp((err, sftp) => {
    if (err) throw err;
    let i = 0;
    const next = () => {
      if (i >= files.length) return run();
      const [local, remote] = files[i++];
      sftp.fastPut(local, remote, (e) => {
        if (e) throw e;
        next();
      });
    };
    const step = (cmd) =>
      new Promise((resolve) => {
        c.exec(cmd, (e, st) => {
          let out = "";
          st.on("data", (d) => (out += d));
          st.stderr.on("data", (d) => (out += d));
          st.on("close", () => {
            console.log(`$ ${cmd}\n${out.trim()}\n`);
            resolve();
          });
        });
      });
    const run = async () => {
      await step("cp /etc/nginx/sites-available/finvery /etc/nginx/sites-available/finvery.bak.$(date +%s)");
      await step("cat /etc/nginx/sites-available/finvery.new > /etc/nginx/sites-available/finvery && rm -f /etc/nginx/sites-available/finvery.new");
      await step("nginx -t && systemctl reload nginx && echo NGINX_OK");
      await step("for i in $(seq 1 25); do curl -s -o /dev/null -w '%{http_code} ' http://127.0.0.1/admin -H 'Host: finvery.ru'; done; echo");
      c.end();
    };
    next();
  });
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
