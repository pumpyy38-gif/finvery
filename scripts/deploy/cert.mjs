import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => c.exec("echo | openssl s_client -connect 127.0.0.1:443 -servername finvery.ru 2>/dev/null | openssl x509 -noout -subject -dates -ext subjectAltName", (e, st) => {
  let out=""; st.on("data",d=>out+=d); st.stderr.on("data",d=>out+=d);
  st.on("close",()=>{console.log(out.trim()); c.end();});
}));
c.on("error", e => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
