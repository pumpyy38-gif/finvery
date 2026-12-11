import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => {
  c.exec("pm2 list | grep finvery; echo ---; tail -12 /var/log/nginx/error.log; echo ---; grep -n 'limit_req' /etc/nginx/sites-available/finvery /etc/nginx/conf.d/finvery-limits.conf", (e, st) => {
    let o=""; st.on("data",d=>o+=d); st.stderr.on("data",d=>o+=d);
    st.on("close",()=>{console.log(o); c.end();});
  });
});
c.on("error", e=>{console.error("ERR", e.message); process.exit(1);});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
