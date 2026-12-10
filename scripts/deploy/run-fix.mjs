import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => {
  c.sftp((e, s) => {
    if (e) throw e;
    s.fastPut("C:/Users/wexqueze/Desktop/finvery/scripts/deploy/fix-ekapusta.mjs", "/opt/finvery/fix-ekapusta.mjs", (e2) => {
      if (e2) throw e2;
      c.exec("cd /opt/finvery && node fix-ekapusta.mjs && rm -f fix-ekapusta.mjs", (e3, st) => {
        let out = "";
        st.on("data", (d) => (out += d));
        st.stderr.on("data", (d) => (out += d));
        st.on("close", () => { console.log(out.trim()); c.end(); });
      });
    });
  });
});
c.on("error", (e) => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
