# 001 — Старт порожнього проєкту: Payload CMS + Next.js + Tailwind CSS 4 + shadcn/ui

**Статус:** реалізовано (каркас, 2026-12-15)  
**Дата:** 2026-12-15  
**Мета:** чистий робочий каркас нового сайту ФК «Динамо» Львів: Next.js-застосунок із вбудованою Payload CMS (адмінка на `/admin`), стилі для публічної частини на Tailwind CSS 4 та shadcn/ui. Без колекцій контенту і без міграції — тільки фундамент для наступних фіч.

---

## 1. Що НЕ входить у цю фічу

- Колекції сайту (новини, тренери, керівництво тощо) і їхнє наповнення з `content/` → фічі 003–005.
- Дизайн сторінок, шапка, меню, футер → фіча 003 (каркас) і наступні.
- Підключення Neon (Postgres + Object Storage для медіа) → [002 — Neon](../002-neon-setup/plan.md).
- Деплой → окрема фіча.

## 2. Стек і версії (перевірено в npm 2026-12-15)

| Пакет | Версія | Примітка |
|---|---|---|
| `payload`, `@payloadcms/next`, `@payloadcms/richtext-lexical`, `@payloadcms/translations` | 3.96.0 | Payload 3 працює всередині Next.js App Router; усі `@payloadcms/*` тієї ж версії, що й `payload` |
| `@payloadcms/db-postgres` | 3.96.0 | адаптер Postgres (Drizzle), підключається до **Neon** |
| `next` | 16.4.6 | версія, яку закріпив шаблон create-payload-app; `@payloadcms/next` вимагає `next >=16.4.5 <17` |
| `react`, `react-dom` | 19.2.x (з шаблону) | |
| `tailwindcss`, `@tailwindcss/postcss` | 4.3.5 | конфіг у CSS (`@theme`), без `tailwind.config.js` |
| `shadcn` (CLI) | 4.24.x | режим Tailwind 4 |
| `sharp` | 0.35.x | обробка зображень для Payload Media |
| `typescript` | 5.7.3 (з шаблону) | у npm уже є TS 7.0 (нативний компілятор); не оновлювати, поки Payload/Next офіційно його не підтримують |
| `npm` | 11.x | разом з Node 24 (pnpm відкинули: глобальний `~/.npmrc` з Azure-реєстром ламає pnpm 12) |

**Середовище:**
- Node.js: Payload вимагає `^22.23.5 || ^24.22.3 || >=26.13.1`. ✅ Встановлено **Node 24.24.0** (Homebrew `node@24`, активна версія; `node@22` відв'язаний). Закріпити в `.nvmrc` (`24`) і `package.json#engines` (`"node": ">=24.22.3 <25"`).
- Пакетний менеджер: **npm** (lock-файл `package-lock.json`). pnpm 12 падає на глобальному `~/.npmrc` (ERR_PNPM_AUTH_INVALID_BASE64), а міняти цей файл не можна.
- База даних: **Neon** (хмарний Postgres). Локальний Postgres і Docker не потрібні.

## 3. Рішення (підтверджено 2026-12-15)

1. **База даних:** ✅ **PostgreSQL на Neon** (`@payloadcms/db-postgres`): реляційні дані (команди, тренери, матчі) лягають природно, міграції через Drizzle.
   - Проєкт Neon `lucky-pine-04110054` (org `org-wandering-base-00687143`), гілка `production`. Налаштування через Neon CLI описане у [фічі 002](../002-neon-setup/plan.md).
   - Два рядки підключення від Neon: `DATABASE_URL` (pooled) для застосунку і `DATABASE_URL_UNPOOLED` (direct) для міграцій.
   - Медіа зберігаються в **Neon Object Storage** (S3-сумісне, `@payloadcms/storage-s3`), також у фічі 002.
   - Локальний Postgres не ставимо.
2. **Розміщення застосунку:** у корені репозиторію `fcdynamo/` (поряд із `content/` і `features/`). Monorepo поки не потрібен.
3. **Мова адмінки:** ✅ українська (`@payloadcms/translations` → `uk`), запасна — англійська.
4. **URL:** ✅ англійські сегменти маршрутів (рішення 2026-12-15): `/news`, `/leadership`, `/coaches`, далі в тому ж стилі (напр. `/dynamostars`, `/fan-zone`). Лише нижній регістр і дефіси, без `.html`. Slug окремих записів (новин) — транслітерація українського заголовка. Старі адреси (`/trenery.html` тощо) переадресовуються 301 на нові.

## 4. Цільова структура

```
fcdynamo/
├── content/                     # зібраний контент старого сайту (вже є)
├── features/                    # плани фіч (цей файл)
├── src/
│   ├── app/
│   │   ├── (frontend)/          # публічний сайт — тут Tailwind + shadcn
│   │   │   ├── layout.tsx       # імпортує globals.css, шрифт Play
│   │   │   ├── page.tsx         # заглушка головної
│   │   │   └── globals.css      # @import "tailwindcss"; @theme ...
│   │   └── (payload)/           # згенерована Payload: /admin, /api — НЕ чіпати вручну
│   │       ├── admin/[[...segments]]/
│   │       ├── api/[...slug]/
│   │       ├── layout.tsx
│   │       └── custom.scss
│   ├── collections/
│   │   ├── Users.ts             # auth-колекція для адмінів
│   │   └── Media.ts             # завантаження зображень (upload, alt обов'язковий)
│   ├── components/
│   │   └── ui/                  # компоненти shadcn/ui
│   ├── lib/
│   │   └── utils.ts             # cn() від shadcn
│   ├── payload.config.ts
│   └── payload-types.ts         # генерується
├── neon.ts                      # політика сервісів Neon (з фічі 002)
├── .neon                        # прив'язка до проєкту/гілки Neon (з фічі 002)
├── components.json              # конфіг shadcn
├── postcss.config.mjs
├── next.config.ts               # обгорнутий withPayload()
├── tsconfig.json                # alias @/* → src/*, @payload-config
├── .env.example
├── .nvmrc
└── package.json
```

**Ключовий принцип:** Tailwind (з його preflight-ресетом) підключається **тільки** в `src/app/(frontend)/layout.tsx`. Адмінка Payload живе в окремій групі `(payload)` зі своїми стилями — так Tailwind не ламає вигляд адмінки.

## 5. Кроки

### Крок 0. Підготовка середовища
- [x] Node 24 LTS (Homebrew `node@24`, 24.24.0). Додати `.nvmrc` (`24`).
- [x] Окремий крок для пакетного менеджера не потрібен: npm іде разом з Node 24.
- [ ] Neon: проєкт уже створено (`lucky-pine-04110054`). Прив'язка й змінні середовища через `neon init` / `neon deploy` у [фічі 002](../002-neon-setup/plan.md), одразу після кроку 1.
- [ ] `git init`, базовий `.gitignore` (node_modules, .next, .env*; `payload-types.ts` не ігнорувати).

### Крок 1. Генерація Payload + Next.js
- [ ] `npx create-payload-app@latest` → шаблон **blank**, БД **Postgres**, пакетний менеджер **npm** (`--use-npm`); рядок підключення на цьому етапі можна залишити порожнім: його запише `neon deploy` (фіча 002).
  - CLI створює нову папку; згенерувати в тимчасову (`fcdynamo-app/`) і перенести вміст у корінь, не зачіпаючи `content/` та `features/`.
- [ ] Перевірити, що в `package.json` версії `next`, `payload`, `@payloadcms/*` узгоджені (усі `@payloadcms/*` — однієї версії з `payload`).
- [ ] Виконати кроки 1–3 [фічі 002](../002-neon-setup/plan.md) (`neon init`, `neon deploy`): Neon запише в `.env` змінні `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AWS_*`.
- [ ] Додати в `.env` власні змінні застосунку:
  ```
  PAYLOAD_SECRET=<випадковий рядок 32+ символів>
  NEXT_PUBLIC_SERVER_URL=http://localhost:3000
  ```
- [ ] `npm run dev` → відкрити `/admin`, створити першого адміністратора.

### Крок 2. Мінімальна конфігурація Payload
- [ ] `payload.config.ts`: `admin.user = Users`, `collections: [Users, Media]`, редактор `lexicalEditor()`, `sharp`, `typescript.outputFile`.
- [ ] `postgresAdapter`: `DATABASE_URL_UNPOOLED` для CLI міграцій, інакше `DATABASE_URL` (pooled); `push: false`. Деталі й код — у фічі 002, крок 4.1.
- [ ] `i18n`: `supportedLanguages: { uk, en }`, `fallbackLanguage: 'uk'`.
- [ ] `Media`: `upload: true`, поле `alt` (text, required), розміри зображень `thumbnail` / `card` / `hero` (ширини 400 / 800 / 1920). Файли зберігаються в Neon Object Storage (фіча 002, крок 4.2).
- [ ] Скрипти: `generate:types`, `generate:importmap`, `migrate:create`, `migrate`.
- [ ] Створити першу міграцію (`npx payload migrate:create init`) і застосувати її до гілки `production` (`npm run migrate`).

### Крок 3. Tailwind CSS 4
- [ ] `npm i -D tailwindcss @tailwindcss/postcss postcss`.
- [ ] `postcss.config.mjs`: `plugins: { '@tailwindcss/postcss': {} }`.
- [ ] `src/app/(frontend)/globals.css`:
  ```css
  @import "tailwindcss";
  ```
  (без `tailwind.config.js` — тема задається в CSS через `@theme`).
- [ ] Імпортувати `globals.css` лише в `(frontend)/layout.tsx`.
- [ ] Шрифт **Play** (кирилиця) через `next/font/google`, прокинути як CSS-змінну `--font-sans`.

### Крок 4. shadcn/ui
- [ ] `npx shadcn@latest init` — стиль за замовчуванням, базовий колір neutral, CSS-файл `src/app/(frontend)/globals.css`, alias `@/components`, `@/lib/utils`.
- [ ] Перевірити `components.json`: `tailwind.config` порожній (режим Tailwind 4), `tailwind.css` вказує на frontend `globals.css`, `rsc: true`.
- [ ] Додати базові компоненти для перевірки: `npx shadcn@latest add button card`.
- [ ] Застосувати обрану тему **«Класичний динамівський»** з `brand/` (див. `brand/README.md`):
  - вміст `brand/theme.css` замість згенерованих shadcn блоків `:root` і `.dark` у `globals.css`;
  - рядки з `brand/theme-inline.css` додати в `@theme inline` (кольори `brand-*`, шрифт Play).
  - Основні кольори: primary `#0648E1`, футер `#1A1A4B` (індиго логотипу), акцент `#00C8FF`, фон білий. Темна тема вже є в `theme.css`.

### Крок 5. Заглушка головної
- [ ] `(frontend)/page.tsx`: заголовок «ФК «Динамо» Львів», `Button` і `Card` зі shadcn, щоб перевірити стилі й шрифт.
- [ ] `metadata`: title, description (з `content/home/index.md`), `lang="uk"` у `<html>`.
- [ ] Favicon з `content/_layout/images/favicon.ico` → `src/app/favicon.ico`.

### Крок 6. Якість коду
- [ ] ESLint (з шаблону Payload/Next) + Prettier з `prettier-plugin-tailwindcss` (сортування класів).
- [ ] `tsc --noEmit` у скрипті `typecheck`.
- [ ] `README.md` у корені: вимоги (Node 24, npm, доступ до Neon), `.env`, команди запуску й міграцій.

## 6. Критерії готовності

- [ ] `npm install && npm run dev` запускається без помилок на чистій машині за README.
- [ ] `/admin` відкривається українською, можна увійти, завантажити зображення в Media (з `alt`), створюються ресайзи.
- [ ] `/` показує заглушку зі стилями Tailwind, шрифтом Play, кольорами теми з `brand/theme.css` і компонентами shadcn (`Button`, `Card`).
- [ ] Адмінка Payload **виглядає стандартно** — без поламаних стилів від Tailwind.
- [ ] `npm run build` проходить; `npm run typecheck` і `npm run lint` — без помилок.
- [ ] `payload-types.ts` генерується, міграція `init` закомічена й застосована до гілки `production` у Neon.
- [ ] `.env` не потрапляє в git; є `.env.example`.

## 7. Ризики та нотатки

- **Neon і cold start:** на безкоштовному плані обчислення засинають після простою, тож перший запит після паузи може тривати 0.5–2 с. Для dev це нормально; для prod — вирішити у фічі деплою (план або налаштування autosuspend).
- **Pooled vs direct:** міграції через pooled-з'єднання (PgBouncer, transaction mode) можуть падати, тому міграції запускати тільки через `DATABASE_URL_UNPOOLED`.
- **Секрети:** рядки підключення Neon містять пароль, тож вони тільки в `.env` (не в git). Для команди — окремі ролі Neon або спільний менеджер секретів.
- **Версії Next ↔ Payload:** Payload чітко обмежує діапазон версій Next. Не оновлювати `next` окремо від `@payloadcms/next`.
- **Tailwind у адмінці:** якщо глобальний CSS випадково підключити в кореневий layout, preflight зіб'є стилі адмінки. Тримати розділення route groups.
- **Кирилиця в slug'ах:** продумати транслітерацію slug'ів у фічі з колекціями (старі URL виду `/906-dynamo-pustomyty-...html` — варто зберегти редиректи).

## 8. Наступні фічі (орієнтовно)

- 002 — [Підключення Neon: Postgres + Object Storage](../002-neon-setup/plan.md).
- 003 — [Новини](../003-news/plan.md): колекція, імпорт, сторінки, мінімальний каркас сайту (шапка, футер).
- 004 — [Керівництво](../004-leadership/plan.md): колекція «Люди», сторінка.
- 005 — [Тренери](../005-coaches/plan.md): команди, локації, сторінка з фільтрами.
- Далі (ще без планів): головна сторінка, Динамостарс, Динамофан, блок партнерів, деплой (хостинг, гілка `production` у Neon, домен).
