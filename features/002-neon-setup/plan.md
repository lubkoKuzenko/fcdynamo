# 002 — Підключення Neon: Postgres + Object Storage

**Статус:** реалізовано (2026-12-15): `neon init` + `neon deploy`, бакет `media`, міграція `init` застосована до `production`  
**Дата:** 2026-12-15  
**Залежить від:** [001 — Payload + Next.js](../001-init-payload-nextjs/plan.md). Потрібна згенерована апка в корені репозиторію.  
**Мета:** прив'язати застосунок до проєкту Neon, створити сервіси **Postgres** (база Payload) і **Object Storage** (S3-сумісне сховище для медіа Payload), підключити їх у коді й довести end-to-end, що все працює.

---

## 1. Вихідні дані

| Параметр | Значення |
|---|---|
| Neon organization | `org-wandering-base-00687143` |
| Neon project | `lucky-pine-04110054` |
| Гілка | `production` |
| Сервіси | `postgres`, `object-storage` |
| CLI | npm-пакет [`neon`](https://www.npmjs.com/package/neon) (офіційний, neondatabase/neon-pkgs), версія на 2026-12-15: 9.16.2 |

### Оригінальна інструкція (від Neon)

```
Set up this app on Neon.
1. `npm i -g neon@latest`. If that fails, use `npx neon@latest` in place of `neon`.
   If a neon command opens a browser sign-in, tell me to finish it there. If that times out or fails, ask me to run `neon login`, then retry.
2. In the project root:
   neon init -y --org-id org-wandering-base-00687143 --project-id lucky-pine-04110054 --branch production --services postgres,object-storage
3. `neon deploy`. It provisions the services in neon.ts and pulls their env vars into `.env.local` (or `.env` if it exists).
4. Wire each service into the app's code using those env vars. Consult the installed Neon agent skills for best practices, e.g., what database driver to use given the app architecture and hosting runtime.
5. Prove it works: `npm run build` must pass, then start the app, each wired service must be tested to prove it works end to end.
6. Report what changed, the command output that proves step 5, and anything that failed.
```

## 2. Що роблять команди Neon (з README CLI)

| Команда | Що відбувається | Що з'являється в репозиторії |
|---|---|---|
| `neon init -y …` | Ставить Neon-плагін або skills для coding-агентів (Claude Code тощо), прив'язує директорію до проєкту й гілки, пише `neon.ts` з поточних сервісів гілки (або з `--services`), встановлює `@neon/config` і `@neon/env` | `.neon` (`{ orgId, projectId, branch }`), `neon.ts`, skills агентів, зміни в `package.json` |
| `neon deploy` | Аліас `neon config apply`: приводить гілку до стану з `neon.ts` (створює bucket тощо), потім робить `env pull` | змінні в `.env` (якщо файл є), інакше в `.env.local` |
| `neon config plan` | Dry-run: показує, що зробить `deploy` | — |
| `neon status` | Поточний стан гілки (тільки читання) | — |
| `neon env pull` | Повторно витягує змінні гілки | оновлює `.env` / `.env.local` |

### Змінні середовища, які запише Neon

| Сервіс | Змінні |
|---|---|
| `postgres` | `DATABASE_URL` (pooled), `DATABASE_URL_UNPOOLED` (direct), `NEON_BRANCH`, `NEON_BRANCH_ID` |
| `object-storage` | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` |

> ⚠️ Назви відрізняються від плану 001 (`DATABASE_URI` / `DATABASE_URI_DIRECT`). Беремо **назви Neon**, а план 001 оновлено відповідно.

## 3. Кроки

### Крок 1. Встановити Neon CLI
- [ ] `npm i -g neon@latest` (Node 24 уже активний). Якщо не вийде, використовувати `npx neon@latest` замість `neon`.
- [ ] `neon me`: перевірити, що CLI авторизований.
  - Якщо команда відкриває вхід у браузері, **власник акаунта завершує його там** (агент чекає до 90 с).
  - Якщо вхід не вдався або вийшов тайм-аут, власник запускає `neon login` сам, потім повторити крок.

### Крок 2. `neon init` у корені проєкту
- [ ] Перед запуском переконатися, що робоче дерево закомічене, щоб бачити diff від `init`.
- [ ] Запустити:
  ```bash
  neon init -y --org-id org-wandering-base-00687143 --project-id lucky-pine-04110054 --branch production --services postgres,object-storage
  ```
- [ ] Переглянути результат:
  - `.neon`: прив'язка до проєкту й гілки `production`. Комітимо: у ньому лише ID, без секретів.
  - `neon.ts`: має містити bucket для медіа. Якщо назва bucket згенерована автоматично, перейменувати на `media` (`neon config add bucket media`) і прибрати зайвий.
  - Встановлені skills агентів (папка `.agents/skills` або плагін): **прочитати** Neon-скіли про вибір драйвера й Object Storage до кроку 4.
  - `package.json`: додані `@neon/config`, `@neon/env`; `package-lock.json` оновився (проєкт на npm).

### Крок 3. `neon deploy`
- [ ] `neon config plan`: переглянути, що буде створено (очікується bucket `media`).
- [ ] `neon deploy`: створює сервіси й тягне змінні.
- [ ] Перевірити, що в `.env` з'явилися всі змінні з §2, а `.env` і `.env.local` є в `.gitignore`.
- [ ] Оновити `.env.example`: тільки назви змінних, без значень.

### Крок 4. Підключити сервіси в коді

#### 4.1 Postgres → Payload
- [ ] **Драйвер:** звірити з Neon-скілами. Очікуване рішення:
  - сайт працює на **Node.js runtime** (Payload не працює в Edge), тому лишаємо `@payloadcms/db-postgres` (node-postgres `pg`) через **pooled** `DATABASE_URL`;
  - `@neondatabase/serverless` (HTTP/WebSocket-драйвер) потрібен лише для Edge або короткоживучих serverless-функцій. Остаточно вирішуємо після скілів і вибору хостингу (фіча деплою).
- [ ] `src/payload.config.ts`:
  ```ts
  db: postgresAdapter({
    pool: {
      // CLI міграцій ходить напряму (без PgBouncer), застосунок — через pooler
      connectionString: process.env.PAYLOAD_MIGRATING === 'true'
        ? process.env.DATABASE_URL_UNPOOLED
        : process.env.DATABASE_URL,
    },
    push: false, // схема змінюється тільки міграціями
  }),
  ```
- [ ] Скрипти в `package.json`: `"migrate": "PAYLOAD_MIGRATING=true payload migrate"`, `"migrate:create": "PAYLOAD_MIGRATING=true payload migrate:create"`.
- [ ] Застосувати міграцію `init` з фічі 001 до гілки `production`.

#### 4.2 Object Storage → медіа Payload
- [ ] `npm i @payloadcms/storage-s3` (тієї ж версії, що й `payload`).
- [ ] У `payload.config.ts` додати плагін:
  ```ts
  s3Storage({
    collections: { media: true },
    bucket: 'media',
    config: {
      endpoint: process.env.AWS_ENDPOINT_URL_S3,
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
      forcePathStyle: true, // для S3-сумісних сховищ; звірити з Neon-скілом
    },
  }),
  ```
- [ ] Доступ до bucket: почати з **private**. Файли віддає Payload через свій API (`/api/media/file/...`) з перевіркою доступу. Перехід на `public_read` + CDN вирішити у фічі деплою.
- [ ] Прибрати `staticDir: media` з колекції `Media` і папку `media/` (локальне сховище більше не використовується).

### Крок 5. Довести, що працює
- [ ] `npm run build` проходить без помилок.
- [ ] `npm run start` (production-збірка) і перевірки end-to-end:
  - **Postgres:**
    - `npm run migrate`: «No migrations to run» або успішне застосування;
    - `/admin`: створити першого адміністратора, вийти й увійти знову;
    - `neon psql -c 'select email from users;'`: користувач є в базі гілки `production`.
  - **Object Storage:**
    - в адмінці завантажити зображення в Media (з `alt`);
    - картинка й ресайзи (`thumbnail`, `card`, `hero`) відкриваються за URL з Payload;
    - файли є в bucket (через `aws s3 ls s3://media --endpoint-url "$AWS_ENDPOINT_URL_S3"` або консоль Neon);
    - видалити медіа в адмінці, тоді файли зникають із bucket.
- [ ] Зберегти вивід команд (build, migrate, psql, s3 ls) для звіту.

### Крок 6. Звіт
- [ ] Список змінених і доданих файлів.
- [ ] Вивід команд з кроку 5.
- [ ] Що не вдалося і чому.

## 4. Критерії готовності

- [ ] Директорія прив'язана до `lucky-pine-04110054` / `production` (`.neon` у git, `neon status` показує сервіси).
- [ ] `neon.ts` описує Postgres і bucket `media`, а `neon config plan` не показує розбіжностей.
- [ ] Секрети тільки в `.env` (не в git), `.env.example` оновлений.
- [ ] `npm run build` проходить; адмінка працює з базою Neon; завантаження медіа йдуть у Neon Object Storage і читаються назад.

## 5. Ризики й відкриті питання

- **Гілка `production` для розробки.** Інструкція прив'язує локальну розробку до продакшн-гілки. Поки сайт порожній, це ок. Перед імпортом контенту (фічі 003–005) створити гілку для розробки: `neon checkout dev --create`, бо `checkout` сам оновить `.env`. Тоді `production` використовується тільки деплоєм.
- **Агентні skills і плагін.** `neon init -y` встановлює Neon-плагін/skills для всіх знайдених агентів, зокрема глобально. Після запуску переглянути, що саме додано, і закомітити проєктні файли свідомо.
- **Пакетний менеджер.** `neon init` ставить пакети тим менеджером, який бачить у директорії; у проєкті npm, тож конфлікту lock-файлів немає.
- **`AWS_*` змінні.** Якщо колись знадобиться інше S3 (AWS, R2), назви конфліктуватимуть: `neon env pull` не перезаписує чужі `AWS_*`, але й не тягне свої. Тримати одне сховище на середовище.
- **Cold start Neon** на безкоштовному плані: перший запит після простою повільніший (див. план 001).
- **Драйвер БД** остаточно залежить від хостингу (Node-сервер чи serverless). Переглянути у фічі деплою.
