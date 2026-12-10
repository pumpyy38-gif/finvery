import { Client } from "ssh2";
import fs from "node:fs";

const files = [
  ["C:/Users/wexqueze/Desktop/finvery/storage/new-offers.json", "/opt/finvery/storage/new-offers.json"],
  ["C:/Users/wexqueze/Desktop/finvery/scripts/deploy/merge-offers.mjs", "/opt/finvery/merge-offers.mjs"],
];

const c = new Client();
c.on("ready", () => {
  c.sftp((err, sftp) => {
    if (err) throw err;
    let i = 0;
    const next = () => {
      if (i >= files.length) {
        c.exec("cd /opt/finvery && node merge-offers.mjs && ls storage/db.json* && node -e \"const d=require('./storage/db.json');console.log('offers',d.offers.length,'mfo',d.offers.filter(o=>o.type==='mfo').length)\"", (e, st) => {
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
