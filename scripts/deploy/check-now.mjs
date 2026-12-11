import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => c.exec("tail -3000 /var/log/nginx/access.log | awk '{print $9}' | sort | uniq -c | sort -rn; echo '---errors:'; tail -5 /var/log/nginx/error.log", (e, st) => {
  let out=""; st.on("data",d=>out+=d); st.stderr.on("data",d=>out+=d);
  st.on("close",()=>{console.log(out); c.end();});
}));
c.on("error", e => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
