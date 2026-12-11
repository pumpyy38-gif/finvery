import fs from "node:fs";

const KEY = fs.readFileSync("storage/indexnow-key.txt", "utf8").trim();
const HOST = "finvery.ru";

const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
console.log("urls in sitemap:", urls.length);

const chunks = [];
for (let i = 0; i < urls.length; i += 100) chunks.push(urls.slice(i, i + 100));

for (const chunk of chunks) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: `https://${HOST}/${KEY}.txt`,
      urlList: chunk,
    }),
  });
  console.log("batch", chunk.length, "->", res.status);
}
