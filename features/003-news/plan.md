# 003 — Новини: колекція, імпорт і сторінки

**Статус:** каркас реалізовано (колекції, міграція, сторінки, порожньо); імпорт контенту з `content/` ще не зроблено  
**Дата:** 2026-12-15  
**Залежить від:** [001 — Payload + Next.js](../001-init-payload-nextjs/plan.md), [002 — Neon](../002-neon-setup/plan.md)  
**Мета:** редактори ведуть новини в адмінці Payload; на сайті є стрічка новин і сторінка новини. 12 новин зі старого сайту (`content/news/`) перенесені разом з обкладинками. Старі URL переадресовуються на нові.

Це перша публічна сторінка нового сайту, тому тут також робиться **мінімальний каркас сайту** (шапка з меню, футер), який перевикористовують фічі 004 і 005.

---

## 1. Вихідні дані (старий сайт)

- Джерело: `content/news/<slug>/index.md` (12 матеріалів, 2026-11-02 … 2026-12-15) + `content/news/index.md`.
- Front matter: `title`, `slug`, `date`, `source`, `cover`, `excerpt`, `views`.
- Тіло: абзаци, **жирні** підзаголовки, нумеровані списки (турнірні таблиці), блоки результатів матчів («Команда – Команда – 1:4», «Голи», «Склад», «Головний тренер»), підпис «Пресслужба ДЮФА «Динамо» (Львів)».
- Обкладинка: одна на новину, 0.4–2.8 МБ, у тілі інших зображень немає.
- Старі URL: `/{id}-{транслітерація}.html`, напр. `/906-dynamo-pustomyty-volodar-vii-kubka-batkiv-dyufa-dynamo.html`. Стрічка: `/?start=6`, `/?start=12`…
- На старій картці новини: обкладинка, заголовок, анонс, дата, перегляди, рейтинг-зірки. **Рейтинг не переносимо.**

## 2. Модель даних

### Колекція `posts` (у адмінці: «Новини»)

| Поле | Тип | Примітка |
|---|---|---|
| `title` | text, required | заголовок |
| `slug` | text, unique, index | генерується з `title` транслітерацією (КМУ-2010), редагується вручну |
| `excerpt` | textarea, required, ≤ 400 символів | анонс для картки та `meta description` |
| `cover` | upload → `media`, required | обкладинка; `alt` береться з Media |
| `content` | richText (Lexical) | тіло новини |
| `publishedAt` | date (з часом), required | дата публікації, за нею сортується стрічка |
| `category` | select, optional | `matches` (Матчі), `tournaments` (Турніри), `academy` (Життя академії). Див. відкрите питання 1 |
| `author` | text, default «Пресслужба ДЮФА «Динамо» (Львів)» | підпис унизу |
| `legacy` | group, у сайдбарі, readOnly | `id` (898…909), `url` (старий URL), `views` (перегляди на старому сайті) |
| `meta` | group | `title`, `description`, `image` (SEO; за замовчуванням з `title`/`excerpt`/`cover`) |

Налаштування колекції:
- `versions: { drafts: { autosave: true, schedulePublish: true } }`: чернетки, автозбереження, відкладена публікація.
- `admin.useAsTitle: 'title'`, `defaultColumns: [title, publishedAt, category, _status]`, `listSearchableFields: [title, excerpt]`.
- `admin.livePreview` → `/news/{slug}?preview=…` (перегляд чернетки).
- Доступ: читання для всіх **лише опублікованих** (`_status = published`), створення/редагування/видалення тільки для авторизованих користувачів.
- Хук `afterChange` / `afterDelete` викликає `revalidatePath('/news')`, `/news/{slug}` і головну (кеш Next оновлюється одразу після публікації).

### Lexical-блоки для `content`
- Стандартні: абзаци, H2–H4, жирний/курсив, списки, посилання, цитата, зображення (upload → media), вбудоване відео YouTube.
- **Блок `matchResult`** («Результат матчу»): `competition` (напр. «Вища ліга НЛМ. U-17. 9-й тур»), `homeTeam`, `awayTeam`, `homeScore`, `awayScore`, `penalties?`, `goals` (textarea), `lineup` (textarea), `headCoach`, `coach`. Рендериться як картка з рахунком.
- Таблиці турнірів поки лишаються нумерованим списком (як на старому сайті).

### Media
- Розміри (з фічі 001): `thumbnail` 400, `card` 800, `hero` 1920. Додати `og` 1200×630 (crop) для соцмереж.
- Обмежити оригінал: `resizeOptions: { width: 2560, withoutEnlargement: true }`, бо обкладинки до 2.8 МБ.
- Формат видачі: WebP через `formatOptions` для розмірів.

## 3. Сторінки (Next.js, `src/app/(frontend)/`)

| URL | Що показує |
|---|---|
| `/news` | стрічка: перша новина великою карткою, далі сітка 3 колонки (1 на мобільних), **12 на сторінку**, пагінація |
| `/news?page=2` | наступні сторінки стрічки |
| `/news/[slug]` | новина: обкладинка (hero), заголовок, дата, категорія, тіло (Lexical → React), підпис автора, блок «Інші новини» (3 останні), кнопки «Поділитися» (Facebook, Telegram, копіювати посилання) |

- Server Components, дані через Local API Payload (`getPayload({ config })`), без HTTP-запитів до власного API.
- `generateStaticParams` для опублікованих новин + ISR (revalidate через хуки, §2).
- `generateMetadata`: title, description, Open Graph (`og`-розмір обкладинки), canonical.
- JSON-LD `NewsArticle` на сторінці новини.
- Рендер Lexical через `@payloadcms/richtext-lexical/react` (`RichText` з власними конвертерами для `matchResult`, зображень, YouTube).
- Зображення через `next/image` (`sizes` під сітку).
- Дата українською: `Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })`, напр. «15 грудня 2026».
- `not-found.tsx` для неіснуючого slug.

### Компоненти (shadcn/ui + тема з `brand/theme.css`)
- `PostCard` (варіанти `featured` / `default`): `Card`, `Badge` для категорії, обкладинка, заголовок, анонс (3 рядки, line-clamp), дата.
- `PostHero`, `MatchResultCard`, `ShareButtons`, `Pagination` (shadcn `pagination`).
- Порожній стан: «Новин поки немає».

### Мінімальний каркас сайту (спільний для 003–005)
- Global `header` у Payload: пункти меню (label, url) і логотип. Початкові значення з `content/_layout/index.md`: Новини, Керівництво, Тренери, Динамостарс, Динамофан.
- Global `footer`: копірайт, посилання на Facebook. Блок партнерів буде пізніше, окремою фічею.
- `SiteHeader` (desktop-меню + мобільне через shadcn `Sheet`), `SiteFooter`. Логотип: `brand/logo.jpg` / `brand/logo-light.png` (світла/темна тема).
- Поки немає нової головної сторінки, `/` показує стрічку новин (як на старому сайті) або редіректить на `/news`. Див. відкрите питання 3.

## 4. Імпорт зі старого сайту

Скрипт `src/scripts/import-news.ts`, запуск: `npx payload run src/scripts/import-news.ts`.

1. Прочитати `content/news/*/index.md` (front matter через `gray-matter`).
2. Обкладинку завантажити в `media` (`payload.create({ collection: 'media', filePath, data: { alt: title } })`).
3. Markdown → Lexical: `convertMarkdownToLexical` з `@payloadcms/richtext-lexical` (з конфігом редактора колекції). Перед цим прибрати з markdown дубль заголовка `# …` і дубль обкладинки `![…](images/…)`: вони вже є окремими полями.
4. Блоки результатів матчів на першому етапі лишаються звичайним текстом. Конвертацію в `matchResult` робимо вручну в адмінці для 2–3 новин як зразок (автоматичний парсинг ненадійний).
5. `slug` = старий slug без числового префікса (`906-dynamo-pustomyty-…` → `dynamo-pustomyty-…`), `legacy.id` = 906, `legacy.url` = `source`, `legacy.views` = `views`, `publishedAt` = `date`, `_status: 'published'`.
6. Ідемпотентність: якщо новина з таким `legacy.id` уже є, оновити, а не дублювати. Прапорець `--dry-run`.
7. Звіт: скільки створено/оновлено/пропущено, список помилок.

## 5. Редиректи зі старих URL (301)

У `next.config.ts` → `redirects()`:
- **12 імпортованих новин:** точкові редиректи `/{id}-{slug}.html` → `/news/{slug}`. Список статичний (старі URL більше не змінюються), генерується з `content/news/*/index.md` (`source` → новий slug) у файл `src/redirects/legacy-news.ts`.
- **Решта архіву (~840 старих новин, які не переносимо):** catch-all `/:id(\\d+)-:slug.html` → `/news`, щоб не було 404. Стоїть **після** точкових редиректів.
- `/` з query `start` (`has: [{ type: 'query', key: 'start' }]`) → `/news` (стара пагінація `/?start=6`).
- `/` з query `format=feed` → `/news/rss.xml` (старі RSS/Atom `/?format=feed&type=rss|atom`).

Плюс RSS: `src/app/(frontend)/news/rss.xml/route.ts` (20 останніх новин).

## 6. Кроки

- [ ] Колекція `posts` + блок `matchResult` + розміри Media; міграція (`npm run migrate:create posts`), `npm run generate:types`.
- [ ] Доступи, версії/чернетки, live preview, хуки ревалідації.
- [ ] Globals `header` / `footer`, `SiteHeader` / `SiteFooter`, layout `(frontend)`.
- [ ] Компоненти: `PostCard`, `PostHero`, `MatchResultCard`, `ShareButtons`; shadcn `badge`, `pagination`, `sheet`, `separator`.
- [ ] Сторінки `/news`, `/news/[slug]`, metadata, JSON-LD, `not-found`.
- [ ] Скрипт імпорту; запуск на гілці Neon (див. відкрите питання 4); ручна перевірка 12 новин.
- [ ] Редиректи (12 точкових + catch-all для архіву) + RSS.
- [ ] Тести: unit для транслітерації slug і парсингу front matter; e2e (Playwright): стрічка → новина → «Інші новини»; редирект старого URL.

## 7. Критерії готовності

- [ ] В адмінці «Новини» можна створити чернетку, переглянути її через live preview, запланувати й опублікувати; після публікації новина з'являється на `/news` без ручного redeploy.
- [ ] Усі 12 новин імпортовані з обкладинками; текст, жирні підзаголовки й списки збережені; дати й порядок як на старому сайті.
- [ ] `/news` і `/news/[slug]` коректні на 360 px, 768 px і 1280 px, у світлій і темній темі.
- [ ] Старий URL `/906-dynamo-pustomyty-volodar-vii-kubka-batkiv-dyufa-dynamo.html` → 301 → `/news/dynamo-pustomyty-volodar-vii-kubka-batkiv-dyufa-dynamo`.
- [ ] Старий URL неперенесеної новини (напр. `/500-bud-yakyi-slug.html`) → 301 → `/news` (без 404).
- [ ] Lighthouse (мобільний) для `/news/[slug]`: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95.
- [ ] Неопубліковані новини недоступні анонімно ні на сайті, ні через `/api/posts`.

## 8. Відкриті питання

1. **Категорії.** Чи потрібні («Матчі», «Турніри», «Життя академії»)? На старому сайті їх немає. Альтернатива: пізніше прив'язувати новини до команд (з фічі 005). Пропоную: додати `category` зараз, а зв'язок із командами після 005.
2. ✅ **Архів — вирішено (2026-12-15):** не переносимо. На новий сайт ідуть тільки 12 новин з `content/news/`. Старі URL решти архіву (~840) редиректять на `/news` (див. §5).
3. **Головна сторінка.** До окремої фічі головної: `/` = стрічка новин чи редирект на `/news`?
4. **Гілка Neon для імпорту.** Імпорт пише контент у базу. Раджу виконувати на гілці `dev` (див. ризики фічі 002), а в `production` переносити після перевірки.
5. **Лічильник переглядів.** Показувати перегляди на новому сайті? Якщо так, потрібен лічильник (поле `views` + інкремент через route handler, з базовим захистом від накрутки). Пропоную не показувати, а старі значення зберегти в `legacy.views`.
