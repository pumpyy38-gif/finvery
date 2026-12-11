import json, re, html

API = json.load(open("storage/offers-all.json", encoding="utf-8"))["data"]
BY = {x["id"]: x for x in API}

existing = {o["id"] for o in json.load(open("storage/prod-db.json", encoding="utf-8"))["offers"]}
try:
    existing |= {o["id"] for o in json.load(open("storage/new-offers.json", encoding="utf-8"))}
except Exception:
    pass

# какие офферы уже есть на сайте (по ID в партнёрской сети)
USED_LEADS = {
    "9024","693","1096","9863","9659","8833","10523","9273","487","9767","1054","11401","677",
}
try:
    USED_LEADS |= set(json.load(open("storage/new-offers-map.json", encoding="utf-8")).values())
except Exception:
    pass

CONNECTED = open("storage/connected-now.txt").read().strip().split(",")

TR = str.maketrans({
    "а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"e","ж":"zh","з":"z","и":"i","й":"j",
    "к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f",
    "х":"h","ц":"c","ч":"ch","ш":"sh","щ":"sch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya",
})

def slugify(s):
    s = s.lower().translate(TR)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return re.sub(r"-{2,}", "-", s)[:42].rsplit("-", 1)[0]

def strip_html(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = html.unescape(s).replace("\xa0", " ")
    return re.sub(r"\s+", " ", s).strip()

def num(v, default=None):
    try:
        return float(str(v).replace(",", ".").replace(" ", ""))
    except Exception:
        return default

PALETTE = ["#4F46E5", "#0E7490", "#B45309", "#15803D", "#B91C1C", "#7C3AED", "#0369A1", "#BE185D", "#334155", "#0F766E"]

def type_of(cats):
    if "40" in cats:
        return "job"
    if "27" in cats:
        return "debit"
    if "4" in cats:
        return "credit"
    if "16" in cats:
        return "loan"
    if "28" in cats:
        return "service"
    if "61" in cats:
        return None
    return "mfo"

def build(oid, idx):
    o = BY[oid]
    ef = o.get("extendedFields") or {}
    cond = ef.get("Условия кредитования") or {}
    req = ef.get("Требования и документы") or {}
    lic = ef.get("Лицензии") or {}
    tags_raw = ef.get("Прочая информация") or {}
    cats = o.get("categories") or []
    typ = type_of(cats)
    if typ is None:
        return None

    name = o.get("site_name") or re.sub(r"\s*\[.*", "", o["name"])
    name = re.sub(r"\s+", " ", name.replace(" - ", " ")).strip()
    if "repeat" in o["name"].lower() or "повтор" in o["name"].lower():
        name += " (повторным клиентам)"
    desc = strip_html(o.get("description", ""))
    low = desc.lower()

    amt_min = int(num(cond.get("Сумма кредита от"), 1000))
    amt_max = int(num(cond.get("Сумма кредита до"), 30000))
    term_min = int(num(cond.get("Срок кредитования от"), 1))
    term_max = int(num(cond.get("Срок кредитования до"), 30))
    months = int(num(cond.get("Срок кредитования(кол-во месяцев)"), 0) or 0)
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

    if typ == "mfo":
        if rate > 5:
            rate = round(rate / 365, 2)
        if rate == 0:
            rate = round((psk_max or 292) / 365, 2)
        rate = round(rate, 2)
        if psk_max == 0:
            psk_min, psk_max = 0, 292
    else:
        rate = 0.0

    if typ in ("debit", "service", "job"):
        amt_min = amt_max = term_min = term_max = 0
        psk_min = psk_max = 0
    if typ == "credit":
        term_min = term_max = 0
        psk_min = psk_max = 0
    if typ == "loan":
        term_min = term_max = 0

    cr = num(((o.get("detail_stats") or {}).get("system") or {}).get("other_cr"))
    approval = "high" if (cr or 0) >= 15 else "medium" if (cr or 0) >= 8 else "low" if cr else "medium"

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
    if "card" in methods or typ in ("debit", "credit"):
        docs.append("Карта на ваше имя")
    if typ == "mfo":
        docs.append("Телефон на ваше имя")

    age_min = int(num(req.get("Минимальный возраст"), 18))
    age_max = int(num(req.get("Максимальный возраст"), 75))

    tags = []
    if "card" in methods:
        tags.append("na-kartu")
    if "sbp" in methods:
        tags.append("sbp")
    if first_free:
        tags += ["bez-procentov", "pervyj-zajm"]
    if "паспорт" in low:
        tags.append("po-pasportu")
    if "быстр" in low or "срочн" in low:
        tags.append("srochno")
    if approval == "high":
        tags.append("vysokoe-odobrenie")
    tags = list(dict.fromkeys(tags))

    highlights = []
    tagline = ""
    job_meta = None
    loan_meta = None

    if typ == "mfo":
        highlights = [f"До {amt_max:,} ₽".replace(",", " "), f"Срок {term_min}–{term_max} дн."]
        if first_free:
            highlights.append(f"0% первый займ до {free_days} дн.")
        elif rate:
            highlights.append(f"Ставка {rate:.2f}% в день".replace(".", ","))
        tagline = f"До {amt_max:,} ₽ на срок до {term_max} дн.".replace(",", " ")
    elif typ == "loan":
        rate_annual = num(cond.get("Ставка до")) or 0
        if rate_annual == 0 or rate_annual > 45:
            mm = re.search(r"от\s*([\d]+[.,]?\d*)\s*%\s*годовых", desc)
            rate_annual = num(mm.group(1)) if mm else 0
        if rate_annual and rate_annual > 45:
            rate_annual = 0
        amt_max = min(max(amt_max, 50000), 5000000)
        term_months = months or 60
        highlights = [f"До {amt_max:,} ₽".replace(",", " "), f"До {term_months} мес."]
        if rate_annual:
            highlights.append(f"Ставка от {rate_annual:.1f}% годовых".replace(".", ","))
        tagline = f"Кредит до {amt_max:,} ₽ на срок до {term_months} мес.".replace(",", " ")
        loan_meta = {"rateAnnual": rate_annual, "termMonthsMin": 3, "termMonthsMax": term_months}
    elif typ in ("debit", "credit"):
        highlights = ["Обслуживание бесплатно" if "бесплат" in low else "Оформление онлайн"]
        if "кешбэк" in low or "кэшбэк" in low:
            highlights.append("Кешбэк за покупки")
        if "доставк" in low:
            highlights.append("Бесплатная доставка карты")
        tagline = "Заявка онлайн, карта на ваш выбор"
    elif typ == "job":
        position = str(cond.get("Должность") or "Сотрудник")
        income_raw = num(cond.get("Доход"))
        schedule = re.sub(r"[\\\\_]+", "/", str(cond.get("График работы") or "гибкий")).strip(" /")
        schedule = re.sub(r"\s+", " ", schedule)
        employment = str(req.get("Тип занятости") or "")
        income = f"до {int(income_raw):,} ₽".replace(",", " ") if income_raw else "по договорённости"
        highlights = [position, f"Доход {income}", f"График: {schedule}"]
        tagline = f"{position}, доход {income}"
        job_meta = {
            "position": position,
            "income": income,
            "schedule": schedule,
            "employment": employment,
            "city": conv_city(desc),
        }
        amt_max = int(income_raw) if income_raw else 0
    else:
        highlights = ["Онлайн-подбор", "Помощь с заявкой"]
        tagline = "Сервис подбора финансовых продуктов"

    about = desc[:700]
    cut = about.rfind(". ")
    if cut > 300:
        about = about[: cut + 1]

    legal = lic.get("Наименование ЮЛ") or ""
    reg = lic.get("Лицензия (N c датой)") or lic.get("Лицензия банка") or ""
    reg_num = ""
    if reg:
        mm = re.search(r"№?\s*([\d/]{6,})", reg)
        reg_num = "№ " + mm.group(1) if mm else reg.strip()

    credit_history = (
        "Без требований к кредитной истории" if ("без требован" in low or "плох" in low) else "Решение принимает кредитор"
    )
    if typ == "job":
        credit_history = "Без проверки кредитной истории"

    return {
        "id": None,
        "slug": None,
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
            "creditHistory": credit_history,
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
        "attention": ["Условия уточняйте на сайте партнёра перед подачей заявки"],
        "reviews": [],
        "faq": [
            {"q": "Как подать заявку?", "a": "Заполните форму на сайте партнёра. Решение принимает кредитор или работодатель — обычно в течение нескольких минут."},
            {"q": "Какие документы нужны?", "a": "Паспорт РФ" + (", карта на ваше имя" if "card" in methods else "") + "."},
            {"q": "Что будет, если не вернуть в срок?", "a": "Начнут начисляться проценты и пени, а данные попадут в кредитную историю. Если не получается вернуть вовремя — свяжитесь с кредитором до даты платежа."},
        ],
        "published": True,
        "logoUrl": None,
        **({"loanMeta": loan_meta} if loan_meta else {}),
        **({"jobMeta": job_meta} if job_meta else {}),
    }


def conv_city(text):
    m = re.search(r"(Москв|Санкт-Петербург|Казан|Екатеринбург|Новосибирск|Ижевск|Нижн|Самар|Краснодар|Ростов)", text)
    return m.group(1) if m else ""


def make(oid, idx):
    o = build(oid, idx)
    if not o:
        return None
    base = slugify(o["name"]) or f"offer-{oid}"
    slug = base
    i = 2
    while slug in existing:
        slug = f"{base}-{i}"
        i += 1
    o["id"] = o["slug"] = slug
    o["logoUrl"] = f"/brand/offers/{slug}.png"
    existing.add(slug)
    return o


out = []
for idx, oid in enumerate(CONNECTED):
    if oid in USED_LEADS:
        continue
    item = make(oid, idx)
    if item:
        out.append((oid, item))

json.dump([i for _, i in out], open("storage/new-offers-all.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump({i["slug"]: oid for oid, i in out}, open("storage/new-offers-all-map.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

from collections import Counter
print("generated", len(out), Counter(i["type"] for _, i in out))
for oid, i in out[:8]:
    print(i["type"], i["slug"], "|", i["name"], "|", i["amountMax"], i["termMax"])
