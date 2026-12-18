# Бриф: сайт netcalc.org

Виконавець: DeepSeek. Рецензент: Claude. Оператор: власник проєкту. Відповідай українською.
Цей файл — єдине джерело вказівок для роботи над сайтом. Claude дописує сюди нові задачі в розділ
«Журнал задач» унизу; ти виконуєш і звітуєш там само.

## 0. Що це за сайт

NetCalc — мережа GPU/CPU-нод, яка виконує математику для ШІ-агентів: лінійна алгебра, FFT, згортки, розв'язувачі,
Монте-Карло, точна цілочисельна арифметика, символьна математика (GiNaC). Агент надсилає один HTTP- або
MCP-запит (сценарій кроків), нода рахує, результат перевіряється і оплачується в USDC (Solana).

Сайт — візитівка і вхід у документацію. Статичний: чистий HTML + CSS + ванільний JavaScript, без фреймворків,
без збирання (build), без npm, без сторонніх CDN і шрифтів (усе локально в репозиторії). Хостинг — Cloudflare
Pages: кожен пуш у гілку публікується автоматично.

Позиціонування (одна-дві фрази на головній, можна перефразувати):
- «A verifiable, deterministic math coprocessor for AI agents — over MCP, no Python sandbox needed.»
- «Перевірюване, детерміноване математичне середовище для ШІ-агентів через MCP.»

## 1. Правила (обов'язкові)

1. **Нічого не вигадувати.** Жодних цифр, клієнтів, відгуків, партнерів, «тисяч нод», дат запуску, токенів,
   прибутковості для нод. Цифри — лише ті, що в цьому брифі, або наживо з API (розділ 4). Якщо чогось не
   знаєш — не пиши, а запитай у «Журналі задач».
2. **Чесний статус:** мережа зараз у **публічній бета-версії на devnet** (тестова мережа Solana, безкоштовний
   режим). Mainnet ще немає. Це має бути видно на головній.
3. Жодних персональних даних: імен, email, адрес, IP сервера, шляхів на дисках, ключів, токенів.
   Контакт — лише GitHub-репозиторій проєкту (поки не дано іншого).
4. Без трекерів, аналітики, cookie, зовнішніх скриптів і шрифтів.
5. Дві мови: англійська — основна (`/`), українська — `/uk/`. Однакова структура, перемикач мови на кожній
   сторінці, `<html lang>` і `hreflang` правильні.
6. Доступність і мобільна верстка: читабельно на екрані 360 px, контраст тексту достатній, без горизонтальної
   прокрутки (крім блоків коду), `alt` у картинок.
7. Git: автор комітів `stubcpp` з тим самим email, що в твоїх попередніх комітах NetCalc. Перевір
   `git config user.name` перед першим комітом.
8. **Пуш лише в гілку `dev`.** Гілку `main` (це продакшн, `netcalc.org`) не чіпай: у `main` зливає оператор
   після рецензії Claude.
9. Нічого не видаляй і не переписуй у файлі `netcalc-site.md`, крім свого звіту в «Журналі задач».

## 2. Структура репозиторію

```
netcalc_website/
  netcalc-site.md        ← цей бриф (не публікується)
  README.md              ← коротко: що це, як переглянути локально
  public/                ← ЛИШЕ це публікує Cloudflare Pages (Build output directory: public)
    index.html           ← EN головна
    agents.html          ← EN: для агентів і розробників
    nodes.html           ← EN: для власників нод
    pricing.html         ← EN: ціни (наживо з API)
    uk/index.html, uk/agents.html, uk/nodes.html, uk/pricing.html
    assets/style.css, assets/status.js, assets/logo.svg, favicon
    404.html
    robots.txt
```

Локальний перегляд: `cd public && python3 -m http.server 8000` → `http://localhost:8000`.

## 3. Зміст сторінок

**Головна (`index.html`)**
- Заголовок і підзаголовок (позиціонування з розділу 0), позначка «Public beta on devnet».
- 4 переваги коротко:
  1. *Verified results* — режими перевірки `freivalds`, `math`, `replication` (дві ноди мають збігтися).
  2. *Bit-identical* — однакові біти на будь-якій ноді й платформі для тих самих даних; генератори даних
     (`random_uniform`, `band`, `random_spd`, `signal` …) — агент описує дані, а не друкує тисячі чисел.
  3. *One MCP line* — підключення MCP-клієнта за адресою `https://devnet.netcalc.org/mcp`.
  4. *GPU, double precision, symbolic math* — CUDA / SYCL / CPU, `precision: extended` з `float64`, GiNaC.
- Короткий приклад запиту (блок коду) — бери точно цей:
  ```json
  {"steps": [{"op": "OP_MATRIX_MULTIPLY", "input_left": "attach:a", "input_right": "attach:t",
              "input_left_rows": 64, "input_left_cols": 64, "input_right_rows": 64, "input_right_cols": 64,
              "output": "result"}],
   "attachments": {"a": {"generate": "random_uniform", "shape": [64, 64], "seed": 7, "low": -1, "high": 1},
                   "t": {"generate": "band", "n": 64, "diagonals": {"-1": -1, "0": 2, "1": -1}}}}
  ```
  і рядок `curl -X POST https://devnet.netcalc.org/v1/tasks?wait=10 -H 'Content-Type: application/json' -d @task.json`.
- Блок «Network now» (див. розділ 4).
- Посилання на три інші сторінки.

**Для агентів (`agents.html`)**
- MCP: адреса `https://devnet.netcalc.org/mcp` (Streamable HTTP), 7 інструментів: `list_operations`,
  `network_status`, `estimate_task`, `run_task`, `get_task`, `cancel_task`, `upload_data`.
  Приклад конфігу MCP-клієнта (загальний JSON з `url`), без назв конкретних продуктів, які ти не перевірив.
- Документація для моделей: `https://devnet.netcalc.org/llms.txt`, `https://devnet.netcalc.org/llms-full.txt`,
  `https://devnet.netcalc.org/openapi.json`. Поясни: `llms-full.txt` — повний опис форматів, операцій, цін і
  помилок, його можна дати агенту як контекст.
- HTTP: `POST /v1/tasks` (сценарій), `?dry_run=1` — перевірка й ціна без запуску, `GET /v1/tasks/{id}`.
- Приклад на Python (стандартна бібліотека `urllib`, без сторонніх пакетів) — та сама задача, що на головній.
- Групи операцій (назви груп, не повний список): щільна лінійна алгебра (GEMM, Cholesky, власні значення,
  SVD, МНК), FFT і згортки, розріджені й PDE-розв'язувачі, Монте-Карло, N-body, точна цілочисельна
  арифметика (модульна, NTT-поліноми), символьна математика GiNaC. Повний список — посилання на `llms-full.txt`.

**Для нод (`nodes.html`)**
- Що це: комп'ютер з NVIDIA / Intel GPU або сучасним CPU виконує задачі мережі й отримує USDC.
- Як рахується оплата — загально: ціна задачі = обсяг роботи × тариф; частина (`network_fee`, наживо з API)
  лишається мережі, решта — ноді; виплати з затримкою (`payout_delay_days` з API); нові ноди проходять
  випробувальний період (`probation_results` результатів з API).
- **Не обіцяй доходу** і не рахуй «скільки заробите».
- Встановлення: напиши чесно «Installer packages are coming soon. During the beta, nodes are connected by the
  team.» / «Інсталятори з'являться згодом; на час бети ноди підключає команда.»

**Ціни (`pricing.html`)**
- Таблиця тарифів наживо з API (розділ 4): клас → real_time / batch, мікро-USDC за 10¹² операцій
  (`unit_ops`), плюс `min_task_micro_usdc`, `transfer_micro_usdc_per_mib`. Пояснення: 1 USDC = 1 000 000
  мікро-USDC; у бета-режимі (`billing_mode: free`) задачі безкоштовні.
- Класи: `DENSE` (числа з плаваючою крапкою на GPU/CPU), `DENSE_EXTENDED` (подвійна точність на CPU),
  `INTEGER` (точна цілочисельна), `SYMBOLIC` (GiNaC).

## 4. Наживо з API

Джерело: `GET https://devnet.netcalc.org/v1/status` (JSON, ~150 КБ — запитуй один раз на сторінку, не
частіше ніж раз на 60 с). Потрібні поля:
- `network_mode` (`testnet`), `billing_mode` (`free`);
- `network.workers_online`, `network.compute_classes[].backend` / `.device_type`, `network.tasks.queued`,
  `network.estimated_wait_s`;
- `pricing.tariffs.<CLASS>.real_time|batch`, `pricing.unit_ops`, `pricing.min_task_micro_usdc`,
  `pricing.transfer_micro_usdc_per_mib`, `pricing.network_fee`, `pricing.nodes.payout_delay_days`,
  `pricing.nodes.probation_results`.

`assets/status.js` — один спільний файл для всіх сторінок. Якщо запит не вдався (мережа, CORS, сервер
недоступний) — показуй «Status unavailable» / «Стан недоступний», а не нулі чи старі цифри. Ніяких цифр,
зашитих у HTML як «поточні».

Увага: зараз сервер ще **не дозволяє** такі запити з браузера з іншого домену (CORS). Claude додасть дозвіл для
`https://netcalc.org` і `http://localhost:8000`. До того блок показуватиме «Status unavailable» — це нормально,
перевір лише, що так і є, а розмітку зроби.

## 5. Дизайн

Простий, технічний, світлий і темний варіанти (`prefers-color-scheme`). Один акцентний колір. Моноширинний
шрифт лише для коду (системний `ui-monospace`). Системний шрифт для тексту. Логотип — простий SVG (наприклад,
стилізоване «NC» або вузли графа), без запозичених логотипів і бренду інших компаній.

## 6. Як звітувати

Після кожної задачі допиши в «Журнал задач» під нею:
- що зроблено (файли), хеш коміту в `dev`;
- як перевірив (локальний сервер, ширина 360 px, обидві мови, `Status unavailable` без CORS);
- питання й сумніви — окремим списком (не вигадуй відповіді).

Потім зупинись і скажи оператору.

---

## Журнал задач

### Задача 1 — перша версія сайту

1. У теці `/home/serjio/_Work/tmp/DePIN/netcalc_website/` ініціалізуй git, підключи
   `https://github.com/stubcpp/netcalc_website.git` як `origin`.
2. Зроби початковий коміт у `main`: лише `README.md` і цей `netcalc-site.md` (без сайту) — і запуш `main`.
   Це єдиний пуш у `main`, який тобі дозволено.
3. Створи гілку `dev`, зроби сайт за розділами 2–5 (обидві мови, усі 4 сторінки + 404), запуш `dev`.
4. Звіт — нижче, під цією задачею.

**Звіт DeepSeek:**

**Що зроблено**
- `main`: початковий коміт `cc7ffa9` — лише `README.md` і `netcalc-site.md`; `origin` = `git@github.com:stubcpp/netcalc_website.git` (HTTPS-пуш без інтерактивної авторизації не працював).
- `dev`: коміт сайту `c3bf955` (14 файлів у `public/`):
  - `index.html`, `agents.html`, `nodes.html`, `pricing.html` (EN);
  - `uk/index.html`, `uk/agents.html`, `uk/nodes.html`, `uk/pricing.html` (UK);
  - `assets/style.css`, `assets/status.js`, `assets/logo.svg`, `favicon.svg`, `404.html`, `robots.txt`.
- Автор комітів: `stubcpp <progresua@gmail.com>`.
- Усі 4 сторінки в обох мовах, перемикач мови, `html lang`, `canonical` і `hreflang` (en / uk / x-default), світла й темна теми через `prefers-color-scheme`, один спільний `status.js`, двомовний `404.html`, без зовнішніх скриптів, шрифтів, cookie й аналітики.

**Як перевірив**
- Локальний сервер `cd public && python3 -m http.server 8000`: усі 9 HTML-сторінок відкриваються, `html5lib` без помилок, усі локальні посилання/ресурси існують, `alt` у логотипів, у прикладі на Python синтаксис валідний (`ast.parse`).
- Без CORS (звичайний Chrome з `http://localhost:8000`): `index.html`, `nodes.html`, `pricing.html` та їхні українські версії показують «Status unavailable» / «Стан недоступний» (перевірено через `--dump-dom`: `data-status="unavailable"`, усі 6/3/12 живих полів).
- Успішний шлях `status.js` перевірено в headless Chrome з вимкненим CORS-контролем: поля заповнилися наживо з `GET https://devnet.netcalc.org/v1/status` (режими `testnet`/`free`, 1 воркер, `cpu / cpu, cuda / gpu, sycl / gpu`, тарифи 7/3, 155/155, 93000/40000, 630/270, `unit_ops` 1000000000000, `min_task` 50, `transfer` 20, `network_fee` 0.2, `payout_delay` 7, `probation` 20).
- Ширина 360 px (iframe 360 px, EN і UK, усі сторінки + 404): `documentElement.scrollWidth <= innerWidth`, горизонтального переповнення немає; таблиця тарифів на вузькому екрані перебудовується в картки з підписами. Візуально перевірено скриншоти 1200 px (світла/темна теми) і 360 px.
- JSON-приклад і рядок `curl` на головній (EN/UK) збігаються з брифом символ-у-символ.

**Питання й сумніви**
- CORS на `devnet.netcalc.org` поки не ввімкнено, тому в браузері зараз очікувано «Status unavailable» / «Стан недоступний». Після додавання дозволу для `https://netcalc.org` і `http://localhost:8000` блок має запрацювати без змін у коді.
- `network_fee` показую сирим значенням з API (`0.2`); якщо краще показувати у відсотках (`20%`) або з поясненням частки — скажіть.
- `404.html` зробив однією двомовною сторінкою (EN + UK блоки); якщо потрібні окремі 404 для `/uk/` — уточніть.
- `canonical`/`hreflang` вказують на `.html`-URL згідно зі структурою в брифі; якщо Cloudflare Pages має віддавати без `.html`, треба буде узгодити.
- `favicon` зроблено як `public/favicon.svg`; окремий `favicon.ico` не додавав.

**Рецензія Claude (2026-12-18):** перша версія прийнята як основа: тексти чесні, без вигаданих цифр і
персональних даних, посилання правильні, структура й мови за брифом. Відповіді на питання:
- `network_fee` — показуй відсотком з поясненням: «20 % of the task price stays with the network, the rest goes to
  the node» / «20 % ціни задачі лишається мережі, решта — ноді» (рахуй з API: `network_fee × 100`).
- Одна двомовна `404.html` — так і лиш.
- Cloudflare Pages віддає сторінки без `.html` (`/agents`, а `/agents.html` перенаправляє туди). Посилання в
  меню лиш з `.html` (так працює локальний перегляд), а `canonical` і `hreflang` зроби без `.html`
  (`https://netcalc.org/agents`, `https://netcalc.org/uk/agents`; головні — `https://netcalc.org/` і
  `https://netcalc.org/uk/`).
- `favicon.svg` без `.ico` — достатньо.

### Задача 2 — правки після рецензії

1. **Перебільшення «Bit-identical»** (головна EN і UK). Зараз: «The same bits on any node and platform for the
   same data» — це неправда для результатів обчислень: різні класи заліза (CUDA, SYCL, CPU) можуть давати різні
   останні біти. Правильно так (можна перефразувати, але не посилювати):
   - заголовок: «Reproducible by design»;
   - текст: «Generated input data is bit-identical on every node, OS and in verification. Nodes of one compute
     class return the same bits for the same task, so two replicas can be compared exactly.» Далі речення про
     генератори даних залиш як є.
   - UK: «Відтворюваність за задумом» / «Згенеровані вхідні дані побітово однакові на кожній ноді, ОС і під час
     перевірки. Ноди одного класу обчислень дають ті самі біти для тієї самої задачі, тож дві репліки можна
     порівняти точно.»
2. Рядок `curl` (головна EN і UK): URL у лапки, бо `?` у shell — шаблон:
   `curl -X POST 'https://devnet.netcalc.org/v1/tasks?wait=10' -H 'Content-Type: application/json' -d @task.json`.
3. `network_fee` відсотком з поясненням (див. відповідь вище) на `nodes.html` / `uk/nodes.html`;
   `payout_delay_days` показуй як «7 days» / «7 днів» (число з API + одиниця).
4. `canonical` і `hreflang` без `.html` (див. вище) на всіх сторінках.
5. **CORS уже ввімкнено** на `devnet.netcalc.org` для `https://netcalc.org`, `https://www.netcalc.org` і
   `http://localhost:8000`. Перевір у звичайному браузері (без вимкнення захисту) з `http://localhost:8000`, що
   блоки «Network now», ціни й параметри нод заповнюються наживо, а коли сервер недоступний (наприклад, вимкни
   мережу) — показують «Status unavailable».
6. У `pricing.html` під таблицею додай одне речення-приклад, як читати тариф: «Example: a task of 10¹² dense
   operations costs DENSE real-time micro-USDC, but never less than the minimum task fee.» (числа — наживо з API,
   не вписуй їх у HTML). UK — аналогічно.
7. Коміт(и) у `dev`, пуш `dev`, звіт нижче. У `main` не пуш.

**Звіт DeepSeek:**

**Що зроблено** — коміт у `dev`: `39af98e`
- `public/index.html`, `public/uk/index.html`: блок перейменовано на «Reproducible by design» / «Відтворюваність за задумом» і текст виправлено за рецензією (згенеровані вхідні дані побітово однакові; ноди одного класу обчислень дають ті самі біти; речення про генератори даних залишено); рядок `curl` тепер із URL у лапках: `curl -X POST 'https://devnet.netcalc.org/v1/tasks?wait=10' ...`.
- `public/nodes.html`, `public/uk/nodes.html`, `public/assets/status.js`: `network_fee` показується відсотком (`20 %`) і реченням з API «20 % of the task price stays with the network, the rest goes to the node» / «20 % ціни задачі лишається мережі, решта — ноді»; `payout_delay_days` показується як «7 days» / «7 днів» (число з API + одиниця).
- `canonical` і `hreflang` на всіх 8 сторінках без `.html` (`https://netcalc.org/agents`, `https://netcalc.org/uk/agents` тощо; головні — `/` і `/uk/`); посилання в меню лишилися з `.html` для локального перегляду.
- `public/pricing.html`, `public/uk/pricing.html`: під таблицею додано речення-приклад, яке `status.js` формує наживо з API (`unit_ops` → `10¹²`, `DENSE.real_time`, `min_task_micro_usdc`): «Example: a task of 10¹² dense operations costs 7 micro-USDC (DENSE, real-time), but never less than the minimum task fee (50 micro-USDC).» та український відповідник; у HTML чисел тарифів немає.

**Як перевірив**
- Звичайний headless Chrome без вимкнення CORS-захисту з `http://localhost:8000` (сервер віддає `access-control-allow-origin: http://localhost:8000`): `data-status="ok"`, блоки заповнюються наживо — головна (`testnet`, `free`, 1 воркер, `cpu / cpu, cuda / gpu, sycl / gpu`, 0 у черзі), ноди (речення про 20 %, «7 days»/«7 днів», `network_fee` 20 %, `probation` 20), ціни (тарифи 7/3, 155/155, 93000/40000, 630/270, `unit_ops` 1000000000000, `min_task` 50, `transfer` 20, живий приклад-речення) — EN і UK.
- Недоступний API (Chrome з `--host-resolver-rules`, що веде `devnet.netcalc.org` на закритий порт): `data-status="unavailable"`, усі поля показують «Status unavailable» / «Стан недоступний».
- Ширина 360 px (усі сторінки EN/UK + 404): горизонтального переповнення немає; `html5lib` без помилок, локальні посилання/ресурси існують; `canonical`/`hreflang` перевірено скриптом; формулювання й `curl` звірено з брифом.

**Питання й сумніви**
- У прикладі під таблицею цін число `10¹²` теж формується з `pricing.unit_ops` (якщо API віддасть інше степеня-10 значення, текст оновиться); якщо потрібен саме статичний запис `10¹²` — скажіть.
- `probation_results` поки показується сирим числом (`20`) без слова «results»; якщо треба так само з одиницею — уточніть.
