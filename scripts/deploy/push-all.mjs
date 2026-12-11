import { Client } from "ssh2";

const files = [
  ["C:/Users/wexqueze/Desktop/finvery/storage/new-offers-all.json", "/opt/finvery/storage/new-offers-all.json"],
  ["C:/Users/wexqueze/Desktop/finvery/scripts/deploy/merge-all.mjs", "/opt/finvery/merge-all.mjs"],
];

const c = new Client();
c.on("ready", () => {
  c.sftp((err, sftp) => {
    if (err) throw err;
    let i = 0;
    const next = () => {
      if (i >= files.length) {
        c.exec("cd /opt/finvery && node merge-all.mjs && rm -f merge-all.mjs", (e, st) => {
          if (e) throw e;
          let out = "";
          st.on("data", (d) => (out += d));
          st.stderr.on("data", (d) => (out += d));
          st.on("close", () => {
            console.log(out.trim());
            c.end();
          });
        });
        return;
      }
      const [local, remote] = files[i++];
      sftp.fastPut(local, remote, (e2) => {
        if (e2) throw e2;
        next();
      });
    };
    next();
  });
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
