import re, urllib.request, concurrent.futures, ssl, collections

ctx = ssl.create_default_context()
req = urllib.request.Request("https://finvery.ru/sitemap.xml", headers={"User-Agent": "Mozilla/5.0"})
xml = urllib.request.urlopen(req, context=ctx, timeout=30).read().decode()
urls = re.findall(r"<loc>(.*?)</loc>", xml)
print("urls:", len(urls))

def check(u):
    try:
        r = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(r, context=ctx, timeout=25) as resp:
            body = resp.read()
            return (u, resp.status, len(body), resp.headers.get("content-type", ""))
    except Exception as e:
        return (u, "ERR", 0, str(e)[:80])

with concurrent.futures.ThreadPoolExecutor(12) as ex:
    res = list(ex.map(check, urls))

bad = [r for r in res if r[1] != 200]
print("non-200:", len(bad))
for r in bad[:20]:
    print(" ", r[1], r[0], r[3])

tiny = [r for r in res if r[1] == 200 and r[2] < 3000]
print("tiny pages:", len(tiny))
for r in tiny[:10]:
    print(" ", r[2], r[0])

dups = [u for u, c in collections.Counter(urls).items() if c > 1]
print("dup urls:", dups[:5])
