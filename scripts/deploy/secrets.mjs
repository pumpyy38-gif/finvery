import fs from "node:fs";
import sodium from "libsodium-wrappers";

const TOKEN = process.env.GH_TOKEN;
const REPO = "pumpyy38-gif/finvery";
const KEY = fs.readFileSync(new URL("./deploy_key", import.meta.url), "utf8");

await sodium.ready;

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  Accept: "application/vnd.github+json",
  "Content-Type": "application/json",
  "User-Agent": "finvery-deploy",
};

const pkRes = await fetch(`https://api.github.com/repos/${REPO}/actions/secrets/public-key`, { headers });
const pk = await pkRes.json();
if (!pk.key) {
  console.error("no public key", pk);
  process.exit(1);
}

function encrypt(value) {
  const binKey = sodium.from_base64(pk.key, sodium.base64_variants.ORIGINAL);
  const binSec = sodium.from_string(value);
  const enc = sodium.crypto_box_seal(binSec, binKey);
  return sodium.to_base64(enc, sodium.base64_variants.ORIGINAL);
}

const secrets = {
  SSH_KEY: KEY,
  SSH_HOST: "84.54.30.126",
  SSH_USER: "root",
};

for (const [name, value] of Object.entries(secrets)) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/actions/secrets/${name}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ encrypted_value: encrypt(value), key_id: pk.key_id }),
  });
  console.log(name, res.status);
}

const list = await fetch(`https://api.github.com/repos/${REPO}/actions/secrets`, { headers });
const data = await list.json();
console.log("secrets:", data.secrets?.map((s) => s.name).join(", "));
