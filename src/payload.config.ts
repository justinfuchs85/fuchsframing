import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { resendAdapter } from '@payloadcms/email-resend'
import sharp from 'sharp'

import { migrations } from './migrations'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Products } from './collections/Products'
import { Frames } from './collections/Frames'
import { Orders } from './collections/Orders'
import { QuoteRequests } from './collections/QuoteRequests'
import { QuotePhotos } from './collections/QuotePhotos'
import { Pricing } from './globals/Pricing'
import { Settings } from './globals/Settings'
import { HomePage } from './globals/HomePage'
import { AboutPage } from './globals/AboutPage'
import { FrameCare } from './globals/FrameCare'
import { Policies } from './globals/Policies'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const useS3 = Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID)
const s3Config = {
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || 'us-east-2',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  },
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Fuchs Framing' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Products, Orders, QuoteRequests, Frames, QuotePhotos, Media, Users],
  globals: [HomePage, AboutPage, FrameCare, Policies, Settings, Pricing],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    // Each Vercel function instance gets its own pool, and the Supabase pooler
    // is shared with the other Fuchs Labs apps, so keep each pool tiny.
    pool: {
      connectionString: process.env.DATABASE_URI || '',
      max: 2,
      idleTimeoutMillis: 10_000,
    },
    // Tables live in their own Postgres schema so this can share a Supabase
    // project (Fuchs Labs) without touching other apps, and move out later with
    // pg_dump --schema=fuchsframing.
    schemaName: process.env.DATABASE_SCHEMA || 'fuchsframing',
    prodMigrations: migrations,
    // In dev Payload pushes schema changes automatically. For production, run
    // `pnpm payload migrate:create` then `pnpm payload migrate`.
    push: process.env.NODE_ENV !== 'production',
  }),
  sharp,
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM || 'frames@fuchsframing.com',
        defaultFromName: 'Fuchs Framing',
      })
    : undefined,
  plugins: [
    // Public bucket: product and site photos, linked straight from the CDN.
    s3Storage({
      enabled: useS3,
      collections: {
        media: process.env.S3_PUBLIC_URL
          ? {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) =>
                `${process.env.S3_PUBLIC_URL}/${prefix ? `${prefix}/` : ''}${filename}`,
            }
          : true,
      },
      bucket: process.env.S3_BUCKET || '',
      config: s3Config,
    }),
    // Private bucket: customers' artwork photos. Payload streams them only to
    // logged-in admins (access control stays on), so there is no public URL.
    s3Storage({
      enabled: useS3,
      collections: { 'quote-photos': true },
      bucket: process.env.S3_PRIVATE_BUCKET || 'fuchsframing-private',
      config: s3Config,
    }),
  ],
})
