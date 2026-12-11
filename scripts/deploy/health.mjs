import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => c.exec("curl -s -o /dev/null -w 'local:%{http_code} ' http://127.0.0.1:3000/zajmy; curl -s -o /dev/null -w 'public:%{http_code} ' https://finvery.ru/zajmy; curl -s -o /dev/null -w 'go:%{http_code}\n' https://finvery.ru/go/zaimer; pm2 jlist | node -e \"let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const a=JSON.parse(s);a.forEach(p=>console.log(p.name,p.pm2_env.status,'restarts',p.pm2_env.restart_time))})\"", (e, st) => {
  let out=""; st.on("data",d=>out+=d); st.stderr.on("data",d=>out+=d);
  st.on("close",()=>{console.log(out.trim()); c.end();});
}));
c.on("error", e => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
