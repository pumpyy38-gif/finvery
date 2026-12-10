import json, re, os

D = json.load(open("storage/offers-all.json", encoding="utf-8"))
BY = {x["id"]: x for x in D["data"]}

def link(i):
    return BY[i]["offer_url"]

def clean(i):
    t = BY[i].get("description") or ""
    t = re.sub(r"<[^>]+>", " ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t

SPECS = [
    dict(id="finmoll", src="9024", name="Финмолл", legal="ООО МКК «ФИНМОЛЛ»", logo="ФМ", color="#334155",
         amin=35000, amax=100000, tmin=30, tmax=365, rmin=0, rmax=0.8, rcalc=0.8, pskmin=0, pskmax=292,
         free=True, appr="high", methods=["card", "sbp"], tags=["po-pasportu", "na-kartu", "vysokoe-odobrenie"],
         rating=4.6, reviews=1870, tagline="До 100 000 ₽ на срок до года",
         highlights=["Сумма до 100 000 ₽", "Срок до 365 дней", "Первый займ без процентов"],
         docs=["Паспорт РФ", "Карта на ваше имя"], credit="Без требований к кредитной истории"),
    dict(id="ekapusta", src="693", name="еКапуста", legal="ООО МКК «Русинтерфинанс»", logo="еК", color="#0EA06A",
         amin=1000, amax=30000, tmin=7, tmax=32, rmin=0, rmax=0.8, rcalc=0.8, pskmin=0, pskmax=292,
         free=True, appr="high", methods=["card", "sbp"], tags=["bez-procentov", "pervyj-zajm", "po-pasportu", "plohaya-ki"],
         rating=4.7, reviews=2430, tagline="Первый займ под 0% до 30 000 ₽",
         highlights=["0% на первый займ", "Одобряют с просрочками", "Деньги на карту за 5 минут"],
         docs=["Паспорт РФ", "Карта на ваше имя"], credit="Лояльный скоринг, рассматривают просрочки"),
    dict(id="kviku", src="1096", name="Kviku", legal="ООО МКК «Квику»", logo="KV", color="#4F46E5",
         amin=3000, amax=100000, tmin=7, tmax=168, rmin=0, rmax=0.8, rcalc=0.8, pskmin=0, pskmax=292,
         free=False, appr="medium", methods=["card", "sbp"], tags=["na-kartu", "po-pasportu", "kruglosutochno"],
         rating=4.4, reviews=980, tagline="Займ на карту по анкете из 7 полей",
         highlights=["До 100 000 ₽", "Скоринг за 30 секунд", "Анкета из 7 полей"],
         docs=["Паспорт РФ", "Карта на ваше имя"], credit="Индивидуальный скоринг"),
    dict(id="maxcredit", src="9863", name="Max.Credit", legal="ООО МКК «Макскредит»", logo="MC", color="#7C6CF6",
         amin=3000, amax=30000, tmin=5, tmax=30, rmin=0, rmax=0.8, rcalc=0.8, pskmin=0, pskmax=292,
         free=True, appr="high", methods=["card", "sbp"], tags=["bez-procentov", "pervyj-zajm", "srochno", "na-kartu"],
         rating=4.5, reviews=1210, tagline="До 30 000 ₽ за 15 минут",
         highlights=["Первый займ 0%", "Деньги за 15 минут", "Возраст 18–70 лет"],
         docs=["Паспорт РФ", "Карта на ваше имя"], credit="Без требований к истории"),
    dict(id="dengi-srazu", src="9659", name="Деньги сразу", legal="ООО МКК «Деньги сразу»", logo="ДС", color="#B25E00",
         amin=1000, amax=100000, tmin=16, tmax=180, rmin=0.8, rmax=0.8, rcalc=0.8, pskmin=292, pskmax=292,
         free=False, appr="medium", methods=["card", "sbp", "cash"], tags=["na-kartu", "po-pasportu"],
         rating=4.2, reviews=640, tagline="До 100 000 ₽ на срок до 180 дней",
         highlights=["Срок до 180 дней", "До 100 000 ₽", "Пролонгация и досрочное погашение"],
         docs=["Паспорт РФ", "Карта на ваше имя"], credit="Рассматривают индивидуально"),
    dict(id="bystrodengi", src="8833", name="Быстроденьги", legal="ООО МКК «Быстроденьги»", logo="БД", color="#D92D20",
         amin=3000, amax=100000, tmin=7, tmax=365, rmin=0, rmax=0.8, rcalc=0.8, pskmin=0, pskmax=292,
         free=True, appr="high", methods=["card", "sbp"], tags=["bez-procentov", "pervyj-zajm", "na-kartu", "vysokoe-odobrenie"],
         rating=4.3, reviews=1560, tagline="Займ на карту до 100 000 ₽",
         highlights=["Первый займ 0%", "Срок до 365 дней", "Офисы и онлайн"],
         docs=["Паспорт РФ", "Карта на ваше имя"], credit="Без требований к истории"),
    dict(id="srochno-dengi", src="10523", name="Срочно деньги", legal="ООО МКК «Срочноденьги»", logo="СД", color="#0F766E",
         amin=2000, amax=30000, tmin=7, tmax=30, rmin=0.8, rmax=0.8, rcalc=0.8, pskmin=292, pskmax=292,
         free=False, appr="medium", methods=["card", "sbp", "cash"], tags=["srochno", "po-pasportu", "plohaya-ki"],
         rating=4.1, reviews=520, tagline="Небольшие суммы до зарплаты",
         highlights=["Решение за 5 минут", "До 30 000 ₽", "Получение наличными"],
         docs=["Паспорт РФ", "Карта на ваше имя"], credit="Индивидуальный скоринг",
         inn="5260271530", reg="№ 2110552000304"),
    dict(id="finterra", src="9273", name="Финтерра", legal="ООО МКК «Финтерра»", logo="ФТ", color="#1D4ED8",
         amin=2000, amax=30000, tmin=7, tmax=31, rmin=0, rmax=0.54, rcalc=0.54, pskmin=0, pskmax=197,
         free=False, appr="high", methods=["card", "sbp"], tags=["na-kartu", "po-pasportu", "vysokoe-odobrenie"],
         rating=4.5, reviews=870, tagline="Ставка от 0,54% в день",
         highlights=["Ставка ниже средней", "До 30 000 ₽", "Быстрое решение"],
         docs=["Паспорт РФ", "Карта на ваше имя"], credit="Без требований к истории"),
    dict(id="tbank-black", src="487", name="Т-Банк Black", legal="АО «ТБанк»", logo="TB", color="#111827",
         type="debit", rating=4.8, reviews=3120, tagline="Дебетовая карта с кэшбэком",
         highlights=["Кэшбэк в категориях", "Обслуживание 0 ₽", "Снятие без комиссии"],
         card=dict(service="0 ₽", cashback="до 30%", rateText="0% годовых")),
    dict(id="psb-keshbek", src="9767", name="ПСБ «Твой кэшбэк»", legal="ПАО «Промсвязьбанк»", logo="ПС", color="#1E40AF",
         type="debit", rating=4.4, reviews=760, tagline="Кэшбэк за покупки в категориях",
         highlights=["Кэшбэк до 5%", "Бесплатное обслуживание", "Переводы по СБП"],
         card=dict(service="0 ₽", cashback="до 5%", rateText="0% годовых")),
    dict(id="tbank-credit", src="1054", name="Т-Банк Кредитная карта", legal="АО «ТБанк»", logo="ТК", color="#111827",
         type="credit", amax=700000, rating=4.6, reviews=1480, tagline="Кредитка с длинным грейсом",
         highlights=["Льготный период 55 дней", "Лимит до 700 000 ₽", "Кэшбэк на покупки"],
         card=dict(service="0 ₽", cashback="1%", grace="55 дней", rateText="0% в грейс, далее по тарифу")),
    dict(id="alfa-100", src="11401", name="Альфа-Банк 100 дней", legal="АО «Альфа-Банк»", logo="АБ", color="#EF3124",
         type="credit", amax=500000, rating=4.5, reviews=2050, tagline="100 дней без процентов",
         highlights=["100 дней без процентов", "Лимит до 500 000 ₽", "Бесплатное обслуживание"],
         card=dict(service="0 ₽", cashback="до 5%", grace="100 дней", rateText="0% в грейс, далее по тарифу")),
    dict(id="kreditnyj-doktor", src="677", name="Кредитный доктор", legal="ПАО «Совкомбанк»", logo="КД", color="#0EA06A",
         type="service", rating=4.0, reviews=310, tagline="Сервис проверки кредитной истории",
         highlights=["Проверка истории", "Подсказки по исправлению", "Онлайн"],
         card=dict(service="онлайн", cashback="0 ₽", rateText="по тарифам сервиса")),
]

def make(s):
    is_mfo = s.get("type", "mfo") == "mfo"
    o = {
        "id": s["id"], "slug": s["id"], "name": s["name"],
        "legalName": s["legal"], "inn": s.get("inn", ""),
        "regNumber": s.get("reg", ""),
        "type": s.get("type", "mfo"),
        "logoText": s["logo"], "logoColor": s["color"],
        "amountMin": s.get("amin", 0), "amountMax": s.get("amax", 0),
        "termMin": s.get("tmin", 0), "termMax": s.get("tmax", 0),
        "rateDayMin": s.get("rmin", 0), "rateDayMax": s.get("rmax", 0), "rateDayCalc": s.get("rcalc", 0),
        "pskMin": s.get("pskmin", 0), "pskMax": s.get("pskmax", 0),
        "firstLoanFree": bool(s.get("free", False)),
        "approvalLevel": s.get("appr", "medium"),
        "gettingMethods": s.get("methods", ["card"]),
        "requirements": {"ageMin": 18, "ageMax": 70, "docs": s.get("docs", ["Паспорт РФ"]), "creditHistory": s.get("credit", "Индивидуальный скоринг")},
        "tags": s.get("tags", []),
        "rating": s.get("rating"), "reviewsCount": s.get("reviews", 0),
        "offerUrl": link(s["src"]),
        "updatedAt": "2026-12-10",
        "highlights": s.get("highlights", []),
        "tagline": s.get("tagline", ""),
        "about": clean(s["src"])[:900] if is_mfo else s.get("tagline", ""),
        "pros": s.get("highlights", [])[:3],
        "attention": ["Условия уточняйте на сайте кредитора перед подачей заявки"] if is_mfo else ["Тарифы могут меняться — проверьте на сайте банка"],
        "reviews": [],
        "faq": [
            {"q": "Как получить деньги?", "a": "Заполните заявку на сайте кредитора — решение принимает кредитор, обычно в течение 5–15 минут."},
            {"q": "Можно ли погасить досрочно?", "a": "Да, проценты начисляются только за фактические дни пользования. Условия уточняйте в договоре."},
        ],
        "published": True,
    }
    if s.get("card"):
        o["cardTerms"] = s["card"]
    return o

offers = [make(s) for s in SPECS]
json.dump(offers, open("storage/real-offers.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("offers:", len(offers))
for o in offers:
    print(o["id"], "|", o["name"], "|", o["offerUrl"][:60])
