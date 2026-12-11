import { Client } from "ssh2";
import fs from "node:fs";

const c = new Client();
c.on("ready", () => {
  c.sftp((err, sftp) => {
    if (err) throw err;
    sftp.fastGet("/opt/finvery/storage/db.json", "C:/Users/wexqueze/Desktop/finvery/storage/prod-db.json", (e) => {
      console.log(e ? "ERR " + e.message : "ok");
      c.end();
    });
  });
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
