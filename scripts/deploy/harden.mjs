import { Client } from "ssh2";

const files = [
  ["C:/Users/wexqueze/Desktop/finvery/deploy/nginx-finvery.conf", "/etc/nginx/sites-available/finvery.new"],
  ["C:/Users/wexqueze/Desktop/finvery/deploy/finvery-limits.conf", "/etc/nginx/conf.d/finvery-limits.conf"],
];

const BACKUP = `#!/bin/bash
set -e
STAMP=$(date +%Y%m%d-%H%M)
DIR=/opt/backups/finvery
mkdir -p "$DIR"
tar -czf "$DIR/db-$STAMP.tar.gz" -C /opt/finvery/storage db.json 2>/dev/null || true
tar -czf "$DIR/env-$STAMP.tar.gz" -C /opt/finvery .env.production 2>/dev/null || true
find "$DIR" -type f -mtime +14 -delete
`;

const c = new Client();
c.on("ready", () => {
  c.sftp((err, sftp) => {
    if (err) throw err;
    let i = 0;
    const next = () => {
      if (i >= files.length) return run();
      const [local, remote] = files[i++];
      sftp.fastPut(local, remote, (e2) => {
        if (e2) throw e2;
        next();
      });
    };
    const run = () => {
      const cmd = [
        "cp /etc/nginx/sites-available/finvery /etc/nginx/sites-available/finvery.bak.$(date +%s)",
        "cat /etc/nginx/sites-available/finvery.new > /etc/nginx/sites-available/finvery",
        "rm -f /etc/nginx/sites-available/finvery.new",
        `cat > /opt/finvery/backup.sh <<'EOF'\n${BACKUP}EOF`,
        "chmod +x /opt/finvery/backup.sh",
        "(crontab -l 2>/dev/null | grep -v 'finvery/backup.sh'; echo '30 4 * * * /opt/finvery/backup.sh >> /var/log/finvery-backup.log 2>&1') | crontab -",
        "nginx -t && systemctl reload nginx && echo NGINX_OK",
        "crontab -l | tail -3",
      ].join(" && ");
      c.exec(cmd, (e, st) => {
        if (e) throw e;
        let out = "";
        st.on("data", (d) => (out += d));
        st.stderr.on("data", (d) => (out += d));
        st.on("close", () => {
          console.log(out.trim());
          c.end();
        });
      });
    };
    next();
  });
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
