import { Client } from "ssh2";
const c = new Client();
const run = (cmd) =>
  new Promise((res, rej) => c.exec(cmd, (e, st) => {
    if (e) return rej(e);
    let out = "";
    st.on("data", (d) => (out += d));
    st.stderr.on("data", (d) => (out += d));
    st.on("close", () => res(out));
  }));

c.on("ready", async () => {
  const cmds = [
    "echo '--- limit hits (errors):'; grep -c 'limiting requests' /var/log/nginx/error.log 2>/dev/null; grep -o 'limiting requests[^,]*' /var/log/nginx/error.log 2>/dev/null | tail -5",
    "echo '--- last 24h status codes:'; tail -50000 /var/log/nginx/access.log | awk '{print $9}' | sort | uniq -c | sort -rn | head -8",
    "echo '--- 429/503 by hour:'; grep -E ' (429|503) ' /var/log/nginx/access.log | tail -2000 | awk '{print $4}' | cut -c2-15 | sort | uniq -c | tail -8",
    "echo '--- zones:'; cat /etc/nginx/conf.d/finvery-limits.conf 2>/dev/null | head -20",
    "echo '--- site conf limits:'; grep -n 'limit_req\\|limit_conn' /etc/nginx/sites-available/finvery | head -10",
    "echo '--- pm2 restarts/errors:'; pm2 jlist 2>/dev/null | node -e \"let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{const a=JSON.parse(s);a.forEach(p=>console.log(p.name,'restarts',p.pm2_env.restart_time,'status',p.pm2_env.status,'uptime_s',Math.round((Date.now()-p.pm2_env.pm_uptime)/1000)))}catch(e){console.log('parse err')}})\"",
    "echo '--- memory/load:'; free -m | head -2; uptime; df -h / | tail -1",
  ];
  for (const cmd of cmds) {
    process.stdout.write((await run(cmd)).trim() + "\n\n");
  }
  c.end();
});
c.on("error", (e) => { console.error("ERR", e.message); process.exit(1); });
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
