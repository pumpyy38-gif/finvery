# Finvery — бриф и промт для генерации логотипа

## Что за бренд (контекст для генератора)

Finvery — российский онлайн-сервис сравнения микрозаймов и банковских карт.
Аудитория 22–45 лет, 75% с телефона. Задача сайта — за 60 секунд показать человеку
переплату в рублях и шанс одобрения, без давления и обещаний «одобрим всем».
Характер бренда: спокойная уверенность, точность, прозрачность, ноль инфантильности.
Не банк с мрамором, не «кредит за 5 минут» с золотыми монетами — скорее аккуратный
цифровой инструмент вроде Linear / Stripe / Revolut по ощущению.

Палитра сайта (использовать ровно эти цвета):
- акцент: `#4F46E5` (индиго)
- второй тон градиента: `#7C6CF6`
- светлая подложка акцента: `#EEF0FF`
- тёмный фон hero: `#0B1020`
- текст: `#0C1220`, вторичный: `#5B6478`
- фон страницы: `#F7F8FB`

Типографика сайта: Manrope 700/800 (заголовки), Inter 400/500 (текст).
Форма: скругления 14–24 px, чистые геометрические формы, тонкие линии, tabular-цифры.

## Идея знака

Основной приём — буква **v** внутри слова **Finvery** как акцент. В знаке v читается
одновременно галочка (подтверждение, «подходит») и стрелка вниз-вверх (движение денег).
Знак должен работать как самостоятельная иконка: квадрат со скруглением 22–26%,
внутри монограмма «F» и акцентная «v» (или только v-галочка).

---

## Промт №1 — основной (вордмарк + иконка)

**EN (для Midjourney / DALL·E / Ideogram / Firefly):**

```
Minimal fintech logo for "Finvery", a Russian loan and debit-card comparison service.
Wordmark "Finvery" in a geometric grotesque sans-serif, ExtraBold, tight letter spacing,
lowercase except the capital F. All letters in near-black #0C1220; the lowercase "v" is
the only accent, colored indigo #4F46E5 and drawn as a soft checkmark-arrow hybrid
(two strokes meeting at the bottom, one stroke slightly longer, rounded 2px caps).
To the left: a compact app icon — rounded square 24% radius, solid indigo #4F46E5,
containing a white letter "F" whose lower bar turns into the same v-check.
Flat vector, no gradients inside the mark, crisp edges, generous white space,
centered on a plain white background, 1:1 composition, logo grid alignment,
professional brand identity presentation, ultra clean, high contrast.
No shadows, no bevels, no 3D, no text effects, no clipart, no coins, no money,
no piggy banks, no people, no shields, no globes, no laurel wreaths.
```

**RU (если генератор понимает русский):**

```
Минималистичный финтех-логотип «Finvery» — сервис сравнения займов и дебетовых карт.
Логотип-надпись «Finvery» геометрическим гротеском ExtraBold, плотный трекинг,
заглавная только F. Все буквы почти чёрные #0C1220, акцентная только строчная «v»:
индиго #4F46E5, форма — мягкое соединение галочки и стрелки, скруглённые окончания.
Слева компактная иконка: квадрат со скруглением 24%, заливка #4F46E5, внутри белая «F»,
нижняя перекладина которой превращается в ту же v-галочку. Плоская векторная графика,
белый фон, много воздуха, аккуратная сетка, презентация фирменного стиля.
Без теней, объёма, градиентов внутри знака, монет, копилок, людей, щитов, глобусов, лавровых венков.
```

## Промт №2 — только иконка (для favicon / app icon)

```
App icon for fintech brand "Finvery": rounded square, corner radius 24%, background
solid indigo #4F46E5, centered geometric monogram — white capital "F" fused with an
indigo-tinted "v" checkmark in #C7C1FF, 8px optical padding, no text, no gradient mesh,
flat vector, sharp 90° and 45° angles, symmetrical, readable at 32×32 px,
isolated on white, brand guideline sheet style, no shadows, no 3D, no coins.
```

## Промт №3 — альтернатива (знак без буквы F)

```
Abstract fintech logo mark: a downward "v" formed by two equal rounded strokes,
the right stroke extends upward into a small upward arrow, suggesting money coming in.
Indigo #4F46E5 on white, flat vector, 2.5:1 stroke ratio, rounded caps, sitting inside
an invisible 24×24 grid, minimal, memorable, works as a social avatar.
Wordmark "Finvery" set in Manrope ExtraBold to the right, #0C1220, with the v accented.
No gradients, no shadows, no coins, no hands, no shields.
```

---

## Негативный промт (вставлять в «negative prompt» / `--no`)

```
coins, banknotes, piggy bank, wallet, credit card photo, shield, lock, globe, rocket,
laurel wreath, crown, house, graph going up, handshake, people, 3D render, bevel,
emboss, drop shadow, glow, lens flare, gradient mesh, neon, gold, green dollar, red,
serif font, script font, handwriting, thin light weight, stretched or condensed letters,
text on a curve, perspective, mockup on a business card, multiple logo variants on one sheet
```

---

## Технические требования к результату

| Параметр | Значение |
| --- | --- |
| Формат | SVG (вектор) + PNG 1024×1024 с прозрачным фоном |
| Горизонтальный логотип | ширина 1200 px, высота иконки 32 px, отступ до текста 10 px |
| Иконка | 512×512, скругление 24%, читается в 32×32 |
| Цвета | только #4F46E5, #0C1220, #FFFFFF (+ #C7C1FF для акцентной v на иконке) |
| Минимальный размер | 24 px по высоте для вордмарка, 16 px для иконки |
| Фон | прозрачный; для тёмного hero — белая версия и монохромная белая |
| Шрифт в вордмарке | Manrope ExtraBold (или аналог: Geist, Inter Tight, Euclid Circular) |

## Как проверять результат

1. Уменьшить до 32×32 — «v» должна оставаться читаемой, без слипания штрихов.
2. Поставить на тёмный #0B1020 — нужна белая версия, индиго на тёмном проваливается.
3. Поставить рядом с заголовком Manrope — вордмарк не должен выглядеть толще или тоньше.
4. Проверить, что в знаке нет случайных деталей: одна идея — галочка-стрелка из «v».
5. Отклонить всё, где есть монеты, копилки, золото, 3D-объём и мелкий текст в иконке.

## Готовые варианты подписи (если генератор делает «logo + tagline»)

- Finvery. Сравните переплату — до заявки.
- Finvery. Займы и карты без мелкого шрифта.
- Finvery. Подбор за 60 секунд.
