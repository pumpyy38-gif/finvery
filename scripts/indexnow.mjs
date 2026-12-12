import fs from "node:fs";

const KEY = fs.readFileSync("storage/indexnow-key.txt", "utf8").trim();
const HOST = "finvery.ru";

const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
let urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

// /sitemap.xml теперь индекс: если внутри лежат другие карты — раскрываем их
if (xml.includes("<sitemapindex")) {
  const childs = urls.filter((u) => u.endsWith(".xml"));
  urls = [];
  for (const child of childs) {
    const body = await (await fetch(child)).text();
    urls.push(...[...body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]));
  }
}
console.log("urls in sitemap:", urls.length);

const chunks = [];
for (let i = 0; i < urls.length; i += 100) chunks.push(urls.slice(i, i + 100));

async function send(chunk, attempt = 1) {
  try {
    return await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: `https://${HOST}/${KEY}.txt`,
        urlList: chunk,
      }),
    });
  } catch (e) {
    if (attempt >= 4) throw e;
    await new Promise((r) => setTimeout(r, 3000 * attempt));
    return send(chunk, attempt + 1);
  }
}

for (const chunk of chunks) {
  const res = await send(chunk);
  console.log("batch", chunk.length, "->", res.status);
}
