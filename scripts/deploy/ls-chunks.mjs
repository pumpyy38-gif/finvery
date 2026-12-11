import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => {
  c.exec("ls /opt/finvery/.next/static/chunks | head -5; echo ---; ls /opt/finvery/.next/static/chunks | grep -E '2414|4613'; echo ---; ls -la /opt/finvery/.next/BUILD_ID && cat /opt/finvery/.next/BUILD_ID; echo ---; pm2 list | head -12", (e, st) => {
    let o=""; st.on("data",d=>o+=d); st.stderr.on("data",d=>o+=d);
    st.on("close",()=>{console.log(o); c.end();});
  });
});
c.on("error", e=>{console.error("ERR", e.message); process.exit(1);});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
