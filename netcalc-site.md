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
