import { Client } from "ssh2";
const c = new Client();
c.on("ready", () => c.exec("grep -n 'http2\|listen 443' /etc/nginx/sites-available/finvery | head; echo '--- TTFB x5:'; for i in 1 2 3 4 5; do curl -s -o /dev/null -w '%{time_starttransfer} ' -H 'Accept-Encoding: gzip' https://finvery.ru/zajmy; done; echo; echo '--- sizes:'; curl -s -o /dev/null -w 'html_gz:%{size_download} ' -H 'Accept-Encoding: gzip' https://finvery.ru/zajmy; curl -s -o /dev/null -w 'html_raw:%{size_download}\n' https://finvery.ru/zajmy; echo '--- RSC prefetch count in html:'; curl -s https://finvery.ru/zajmy | grep -o 'rel=\"prefetch\"' | wc -l", (e, st) => {
  let out=""; st.on("data",d=>out+=d); st.stderr.on("data",d=>out+=d);
  st.on("close",()=>{console.log(out.trim()); c.end();});
}));
c.on("error", e => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
