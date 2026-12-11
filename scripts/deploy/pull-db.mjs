import { Client } from "ssh2";
import fs from "node:fs";

const c = new Client();
c.on("ready", () => {
  c.exec("cat /opt/finvery/storage/db.json", (err, st) => {
    if (err) throw err;
    let out = "";
    st.on("data", (d) => (out += d));
    st.on("close", () => {
      fs.writeFileSync("storage/prod-db.json", out);
      const db = JSON.parse(out);
      console.log("offers:", db.offers.length, "articles:", db.articles.length);
      c.end();
    });
  });
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
