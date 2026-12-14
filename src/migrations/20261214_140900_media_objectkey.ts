import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// The S3 storage plugin adds an `_objectKey` field to Media once S3 is turned on.
// The initial migration was generated without S3, so the column was missing.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "fuchsframing"."media" ADD COLUMN IF NOT EXISTS "_objectkey" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "fuchsframing"."media" DROP COLUMN IF EXISTS "_objectkey";`)
}
