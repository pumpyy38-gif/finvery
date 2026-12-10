import json, re, html

API = json.load(open("storage/offers-all.json", encoding="utf-8"))["data"]
BY = {x["id"]: x for x in API}
PROD = json.load(open("storage/prod-db.json", encoding="utf-8"))
EXISTING = {o["id"] for o in PROD["offers"]} | {o["slug"] for o in PROD["offers"]}

NEW_IDS = """10168,10415,10637,11027,11087,11309,11364,11509,11524,11592,11608,11650,11762,11854,11862,11983,12059,12129,12189,12213,12253""".split(",")

TR = str.maketrans({
    "а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"e","ж":"zh","з":"z","и":"i","й":"j",
    "к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f",
    "х":"h","ц":"c","ч":"ch","ш":"sh","щ":"sch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya",
})

def slugify(s):
    s = s.lower().translate(TR)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return re.sub(r"-{2,}", "-", s)[:40]

def strip_html(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = html.unescape(s).replace("\xa0", " ")
    return re.sub(r"\s+", " ", s).strip()

PALETTE = ["#4F46E5", "#0E7490", "#B45309", "#15803D", "#B91C1C", "#7C3AED", "#0369A1", "#BE185D", "#334155", "#0F766E"]

def num(v, default=None):
    try:
        return float(str(v).replace(",", ".").replace(" ", ""))
    except Exception:
        return default

def build(oid):
    o = BY[oid]
    ef = o.get("extendedFields") or {}
    cond = ef.get("Условия кредитования") or {}
    req = ef.get("Требования и документы") or {}
    lic = ef.get("Лицензии") or {}
    tags_raw = ef.get("Прочая информация") or {}
    cats = o.get("categories") or []
    name = o.get("site_name") or re.sub(r"\s*\[.*", "", o["name"])
    name = re.sub(r"\s+", " ", name.replace(" - ", " ")).strip()
    if "repeat" in o["name"].lower() or "повтор" in o["name"].lower():
        name += " (повторным клиентам)"
    desc = strip_html(o.get("description", ""))

    if "14" in cats:
        typ = "mfo"
    elif "27" in cats:
        typ = "debit"
    elif "4" in cats:
        typ = "credit"
    else:
        typ = "service"

    amt_min = int(num(cond.get("Сумма кредита от"), 1000))
    amt_max = int(num(cond.get("Сумма кредита до"), 30000))
    term_min = int(num(cond.get("Срок кредитования от"), 1))
    term_max = int(num(cond.get("Срок кредитования до"), 30))
    rate = num(cond.get("Проценты по кредиту")) or num(cond.get("Ставка до")) or 0.0
    free_days = int(num(cond.get("Дней без %"), 0) or 0)
    first_free = free_days > 0

    psk_min, psk_max = 0, 292
    m = re.search(r"ПСК\s*([\d.,]+)\s*[-–]\s*([\d.,]+)\s*%", desc)
    if m:
        psk_min, psk_max = int(num(m.group(1), 0)), int(num(m.group(2), 292))
    else:
        m2 = re.search(r"ПСК\s*([\d.,]+)\s*%", desc)
        if m2:
            psk_min = psk_max = int(num(m2.group(1), 292))

    # ставку в анкетах часто дают как годовую ПСК — приводим к «% в день»
    if rate > 5:
        rate = round(rate / 365, 2)
    if typ == "mfo" and rate == 0:
        rate = round((psk_max or 292) / 365, 2)
    rate = round(rate, 2)
    if typ == "mfo" and psk_max == 0:
        psk_min, psk_max = 0, 292
    # карты и сервисы не считаются по сумме/сроку займа
    if typ in ("debit", "service"):
        amt_min = amt_max = term_min = term_max = 0
        psk_min = psk_max = 0
        rate = 0.0
    elif typ == "credit":
        term_min = term_max = 0
        psk_min = psk_max = 0

    cr = num(((o.get("detail_stats") or {}).get("system") or {}).get("other_cr"))
    approval = "high" if (cr or 0) >= 15 else "medium" if (cr or 0) >= 8 else "low" if cr else "medium"

    low = desc.lower()
    methods = []
    if "карт" in low or "card" in low:
        methods.append("card")
    if "сбп" in low:
        methods.append("sbp")
    if "счёт" in low or "счет" in low:
        methods.append("account")
    if "наличн" in low:
        methods.append("cash")
    if not methods:
        methods = ["card", "sbp"] if typ == "mfo" else ["card"]

    docs = ["Паспорт РФ"]
    if "card" in methods or typ != "mfo":
        docs.append("Карта на ваше имя")
    if typ == "mfo":
        docs.append("Телефон на ваше имя")

    age_min = int(num(req.get("Минимальный возраст"), 18))
    age_max = int(num(req.get("Максимальный возраст"), 70))

    tags = []
    joined = " ".join([str(v) for v in tags_raw.values()]).lower() + " " + low
    if "на карту" in joined or "card" in methods:
        tags.append("na-kartu")
    if "сбп" in joined:
        tags.append("sbp")
    if first_free:
        tags += ["bez-procentov", "pervyj-zajm"]
    if "паспорт" in joined:
        tags.append("po-pasportu")
    if "быстр" in joined or "срочн" in joined:
        tags.append("srochno")
    if approval == "high":
        tags.append("vysokoe-odobrenie")
    tags = list(dict.fromkeys(tags))

    if typ == "mfo":
        highlights = [f"До {amt_max:,} ₽".replace(",", " "), f"Срок {term_min}–{term_max} дн."]
        if first_free:
            highlights.append(f"0% первый займ до {free_days} дн.")
        elif rate:
            highlights.append(f"Ставка {rate:.2f}% в день".replace(".", ","))
        tagline = f"До {amt_max:,} ₽ на срок до {term_max} дн.".replace(",", " ")
    elif typ in ("debit", "credit"):
        highlights = ["Обслуживание бесплатно" if "бесплат" in low else "Оформление онлайн"]
        if "кешбэк" in low or "кэшбэк" in low:
            highlights.append("Кешбэк за покупки")
        if "доставк" in low:
            highlights.append("Бесплатная доставка карты")
        highlights = highlights[:3]
        tagline = "Заявка онлайн, карта на ваш выбор"
        term_min, term_max = 0, 0
    else:
        highlights = ["Онлайн-подбор", "Помощь с заявкой"]
        tagline = "Сервис подбора финансовых продуктов"
        term_min, term_max = 0, 0

    about = desc[:700]
    cut = about.rfind(". ")
    if cut > 300:
        about = about[: cut + 1]

    legal = lic.get("Наименование ЮЛ") or ""
    reg = lic.get("Лицензия (N c датой)") or ""
    reg_num = ""
    if reg:
        mm = re.search(r"№\s*([\d/]+)", reg)
        reg_num = "№ " + mm.group(1) if mm else reg

    idx = len(EXISTING) + NEW_IDS.index(oid)
    return {
        "id": None, "slug": None,
        "name": name,
        "legalName": legal,
        "inn": lic.get("ИНН") or "",
        "regNumber": reg_num,
        "type": typ,
        "logoText": "".join([w[0] for w in re.split(r"[\s\-]+", name) if w])[:2].upper(),
        "logoColor": PALETTE[idx % len(PALETTE)],
        "amountMin": amt_min,
        "amountMax": amt_max,
        "termMin": term_min,
        "termMax": term_max,
        "rateDayMin": 0 if first_free else rate,
        "rateDayMax": rate,
        "rateDayCalc": rate or 0.8,
        "pskMin": psk_min,
        "pskMax": psk_max,
        "firstLoanFree": first_free,
        "approvalLevel": approval,
        "gettingMethods": methods,
        "requirements": {
            "ageMin": age_min,
            "ageMax": age_max,
            "docs": docs,
            "creditHistory": "Без требований к кредитной истории" if ("без требован" in low or "плох" in low) else "Решение принимает кредитор",
        },
        "tags": tags,
        "rating": None,
        "reviewsCount": 0,
        "offerUrl": o.get("offer_url") or "",
        "updatedAt": (o.get("modified") or "")[:10],
        "highlights": highlights,
        "tagline": tagline,
        "about": about,
        "pros": highlights,
        "attention": ["Условия уточняйте на сайте кредитора перед подачей заявки"],
        "reviews": [],
        "faq": [
            {"q": "Как подать заявку?", "a": "Заполните форму на сайте кредитора. Решение принимает кредитор — обычно в течение нескольких минут."},
            {"q": "Какие документы нужны?", "a": "Паспорт РФ" + (", карта на ваше имя" if "card" in methods else "") + ". Подтверждение дохода обычно не требуется."},
            {"q": "Что будет, если не вернуть в срок?", "a": "Начнут начисляться проценты и пени, а данные попадут в кредитную историю. Если не получается вернуть вовремя — свяжитесь с кредитором до даты платежа."},
        ],
        "published": True,
        "logoUrl": None,
    }

def make(oid):
    o = build(oid)
    base = slugify(o["name"])
    if len(base) > 42:
        base = base[:42].rsplit("-", 1)[0]
    slug = base
    i = 2
    while slug in EXISTING:
        slug = f"{base}-{i}"
        i += 1
    o["id"] = o["slug"] = slug
    o["logoUrl"] = f"/brand/offers/{slug}.png"
    EXISTING.add(slug)
    return o

out = [make(i) for i in NEW_IDS]
json.dump(out, open("storage/new-offers.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump({o["slug"]: oid for o, oid in zip(out, NEW_IDS)}, open("storage/new-offers-map.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("generated", len(out))
for o in out:
    print(o["type"], o["slug"], "|", o["name"], "|", o["amountMin"], "-", o["amountMax"], "|", o["termMin"], "-", o["termMax"], "| rate", o["rateDayMax"], "| psk", o["pskMin"], "-", o["pskMax"], "|", o["approvalLevel"], "|", ",".join(o["tags"]))
