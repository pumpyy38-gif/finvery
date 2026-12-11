import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => {
  c.exec("cd /opt/finvery && pm2 restart finvery --update-env && sleep 6 && pm2 list | grep finvery && curl -s http://127.0.0.1:3000/zajmy | grep -o 'static/chunks/2414-[a-z0-9]*\.js' | head -2 && ls .next/static/chunks | grep 2414", (e, st) => {
    let o=""; st.on("data",d=>o+=d); st.stderr.on("data",d=>o+=d);
    st.on("close",()=>{console.log(o); c.end();});
  });
});
c.on("error", e=>{console.error("ERR", e.message); process.exit(1);});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
