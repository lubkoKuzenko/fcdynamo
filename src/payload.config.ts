import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { en } from '@payloadcms/translations/languages/en'
import { uk } from '@payloadcms/translations/languages/uk'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Locations } from './collections/Locations'
import { Media } from './collections/Media'
import { Partners } from './collections/Partners'
import { People } from './collections/People'
import { Posts } from './collections/Posts'
import { Teams } from './collections/Teams'
import { Users } from './collections/Users'
import { Footer } from './globals/Footer'
import { Header } from './globals/Header'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Neon (фіча 002): застосунок ходить через pooled DATABASE_URL,
 * CLI міграцій — через direct DATABASE_URL_UNPOOLED (PgBouncer у transaction mode ламає міграції).
 */
const isMigrating = process.env.PAYLOAD_MIGRATING === 'true'
const connectionString = (isMigrating ? process.env.DATABASE_URL_UNPOOLED : process.env.DATABASE_URL) || ''

export default buildConfig({
  // serverURL не задаємо: тоді URL медіа відносні (/api/media/file/*) і працюють з next/image localPatterns
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' — ФК «Динамо» Львів' },
  },
  i18n: {
    supportedLanguages: { uk, en },
    fallbackLanguage: 'uk',
  },
  collections: [Posts, People, Teams, Locations, Partners, Media, Users],
  globals: [Header, Footer],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString },
    // схема змінюється лише міграціями (npm run migrate), без dev push
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [
    // Neon Object Storage, bucket `media` (private). Файли віддає Payload через /api/media/file/*.
    s3Storage({
      collections: { media: true },
      bucket: process.env.S3_BUCKET || 'media',
      config: {
        endpoint: process.env.AWS_ENDPOINT_URL_S3,
        region: process.env.AWS_REGION,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        },
        // Neon вимагає path-style адресацію (skill neon-object-storage)
        forcePathStyle: true,
      },
    }),
  ],
})
