import re
import os
import urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "fonts")
CSS_PATH = os.path.join(os.path.dirname(__file__), "..", "app", "fonts.css")

FAMILIES = [
    ("Inter", "Inter", [400, 500, 600, 700]),
    ("Manrope", "Manrope", [600, 700, 800]),
]

BLOCK_RE = re.compile(
    r"/\*\s*([a-z-]+)\s*\*/\s*@font-face\s*\{(.*?)\}", re.S
)


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


os.makedirs(OUT_DIR, exist_ok=True)
lines = ["/* Локальные подмножества шрифтов Inter и Manrope (cyrillic + latin).", "   Файлы скачаны из Google Fonts и отдаются с этого домена. */", ""]

for family, folder, weights in FAMILIES:
    url = f"https://fonts.googleapis.com/css2?family={family}:wght@{';'.join(map(str, weights))}&display=swap"
    css = fetch(url).decode("utf-8")
    count = 0
    for subset, body in BLOCK_RE.findall(css):
        if subset not in ("cyrillic", "latin"):
            continue
        weight = re.search(r"font-weight:\s*(\d+)", body).group(1)
        src = re.search(r"url\((https://[^)]+\.woff2)\)", body).group(1)
        urange = re.search(r"unicode-range:\s*([^;]+);", body).group(1).strip()
        fname = f"{family.lower()}-{subset}-{weight}.woff2"
        path = os.path.join(OUT_DIR, fname)
        if not os.path.exists(path):
            data = fetch(src)
            with open(path, "wb") as f:
                f.write(data)
            print("saved", fname, len(data))
        lines.append(
            "@font-face {\n"
            f"  font-family: '{family}';\n"
            "  font-style: normal;\n"
            f"  font-weight: {weight};\n"
            "  font-display: swap;\n"
            f"  src: url('/fonts/{fname}') format('woff2');\n"
            f"  unicode-range: {urange};\n"
            "}"
        )
        count += 1
    print(family, "faces:", count)

with open(CSS_PATH, "w", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")
print("css written:", CSS_PATH)
