import { Client } from "ssh2";

const c = new Client();
c.on("ready", () => {
  c.exec("grep -E 'ADMIN_(PASSWORD|SECRET)' /opt/finvery/.env.production | sed 's/=.*/=<set>/'; echo ---; grep ADMIN_PASSWORD /opt/finvery/.env.production", (e, st) => {
    let out = "";
    st.on("data", (d) => (out += d));
    st.stderr.on("data", (d) => (out += d));
    st.on("close", () => {
      console.log(out.trim());
      c.end();
    });
  });
});
c.on("error", (e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
c.connect({ host: "84.54.30.126", username: "root", password: process.env.SSH_PASS, readyTimeout: 20000 });
