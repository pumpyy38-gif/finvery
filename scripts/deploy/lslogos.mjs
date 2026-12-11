import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => {
  c.exec("ls -la /opt/finvery/public/brand/offers | awk '{print $5, $9}' | sort -n | head -12; echo ---; ls /opt/finvery/public/brand/offers | wc -l; echo ---; for f in alfa.png alfa-2.png webbankir.png yukki.png yukki-2.png zajmer.png; do printf '%s ' $f; stat -c %s /opt/finvery/public/brand/offers/$f 2>/dev/null || echo MISSING; done", (e, st) => {
    let o=""; st.on("data",d=>o+=d); st.stderr.on("data",d=>o+=d);
    st.on("close",()=>{console.log(o); c.end();});
  });
});
c.on("error", e=>{console.error("ERR", e.message); process.exit(1);});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
