import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => c.exec("curl -sI -H 'Accept-Encoding: gzip, br' http://127.0.0.1:3000/zajmy | head -20; echo '--- via nginx:'; curl -sI -H 'Accept-Encoding: gzip, br' https://finvery.ru/zajmy | grep -iE 'content-encoding|content-length|cache-control|vary|x-nextjs|server'", (e, st) => {
  let out=""; st.on("data",d=>out+=d); st.stderr.on("data",d=>out+=d);
  st.on("close",()=>{console.log(out.trim()); c.end();});
}));
c.on("error", e => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
