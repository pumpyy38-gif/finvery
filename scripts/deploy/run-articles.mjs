import { Client } from "ssh2";

const c = new Client();
c.on("ready", () => {
  c.sftp((err, sftp) => {
    if (err) throw err;
    sftp.fastPut(
      "C:/Users/wexqueze/Desktop/finvery/scripts/deploy/add-articles3.mjs",
      "/opt/finvery/add-articles3.mjs",
      (e) => {
        if (e) throw e;
        c.exec("cd /opt/finvery && node add-articles3.mjs && rm -f add-articles3.mjs", (e2, st) => {
          let out = "";
          st.on("data", (d) => (out += d));
          st.stderr.on("data", (d) => (out += d));
          st.on("close", () => {
            console.log(out.trim());
            c.end();
          });
        });
      },
    );
  });
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
