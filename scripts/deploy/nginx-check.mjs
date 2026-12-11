import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => {
  c.exec("cat /etc/nginx/sites-available/finvery 2>/dev/null || ls /etc/nginx/sites-enabled; echo '---'; crontab -l | tail -5", (e, st) => {
    let out = ""; st.on("data", d => out += d); st.stderr.on("data", d => out += d);
    st.on("close", () => { console.log(out); c.end(); });
  });
});
c.on("error", e => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
