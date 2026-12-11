import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => c.sftp((e, sftp) => {
  if (e) throw e;
  sftp.fastPut("C:/Users/wexqueze/Desktop/finvery/scripts/deploy/unpublish-stale.mjs", "/opt/finvery/unpublish-stale.mjs", (err) => {
    if (err) throw err;
    c.exec("cd /opt/finvery && node unpublish-stale.mjs && rm -f unpublish-stale.mjs", (e2, st) => {
      let out=""; st.on("data",d=>out+=d); st.stderr.on("data",d=>out+=d);
      st.on("close",()=>{console.log(out.trim()); c.end();});
    });
  });
}));
c.on("error", e => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
