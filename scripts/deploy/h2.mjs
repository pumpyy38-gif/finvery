import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => c.exec("grep -n 'listen' /etc/nginx/sites-available/finvery; echo '--- curl h2:'; curl -sI -o /dev/null -w '%{http_version}\n' https://finvery.ru/; grep -rn 'http2' /etc/nginx/nginx.conf | head", (e, st) => {
  let out=""; st.on("data",d=>out+=d); st.stderr.on("data",d=>out+=d);
  st.on("close",()=>{console.log(out.trim()); c.end();});
}));
c.on("error", e => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
