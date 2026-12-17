# ФК «Динамо» Львів — сайт

Next.js 16 + Payload CMS 3 (адмінка на `/admin`), Tailwind CSS 4 + shadcn/ui, база й медіа в **Neon** (Postgres + Object Storage).

Плани фіч — у [`features/`](features/), бренд і тема — у [`brand/`](brand/), зібраний зі старого сайту контент — у [`content/`](content/).

## Вимоги

- Node.js 24 (`.nvmrc`), npm 11
- Neon CLI (`npm i -g neon`) і доступ до проєкту Neon `lucky-pine-04110054`

## Перший запуск

```bash
npm install
neon login                 # один раз, у браузері
neon link                  # якщо немає файлу .neon
neon env pull              # пише DATABASE_URL, DATABASE_URL_UNPOOLED, AWS_* у .env
```

Ще потрібні в `.env` (див. `.env.example`):

- `PAYLOAD_SECRET`: довгий випадковий рядок
- `SITE_URL`: адреса сайту, напр. `http://localhost:3000`. На Vercel без неї береться адреса деплою; задайте, коли підключите власний домен

```bash
npm run migrate            # застосувати міграції до гілки Neon
npm run dev                # http://localhost:3000, адмінка на /admin
```

На порожній базі `/admin` відкриває форму створення першого адміністратора.

## Команди

| Команда | Що робить |
|---|---|
| `npm run dev` | dev-сервер |
| `npm run build` / `npm start` | production-збірка і запуск |
| `npm run migrate` | застосувати міграції (через `DATABASE_URL_UNPOOLED`) |
| `npm run migrate:create <name>` | нова міграція після змін у колекціях |
| `npm run migrate:status` | стан міграцій |
| `npm run generate:types` | оновити `src/payload-types.ts` |
| `npm run generate:importmap` | оновити importMap адмінки |
| `npm run typecheck` / `npm run lint` | перевірки |

Схема змінюється тільки міграціями (`push: false`).

## Структура

- `src/collections`: Posts, People (керівництво й тренери), Teams, Locations, Media, Users
- `src/globals`: Header, Footer
- `src/app/(frontend)`: `/`, `/news`, `/news/[slug]`, `/news/rss.xml`, `/leadership`, `/coaches`
- `src/app/(payload)`: адмінка й API Payload
- `redirects.ts`: 301-редиректи зі старих URL (`*.html`, `?format=feed`)
- `neon.ts`: конфіг сервісів Neon (бакет `media`); зміни застосовує `neon deploy`
- `src/proxy.ts`: адмінка українською за замовчуванням (cookie `payload-lng`)
