import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fuchsframing"."products" ADD COLUMN "outside_width" numeric;
  ALTER TABLE "fuchsframing"."products" ADD COLUMN "outside_height" numeric;
  ALTER TABLE "fuchsframing"."products" ADD COLUMN "face_width" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fuchsframing"."products" DROP COLUMN "outside_width";
  ALTER TABLE "fuchsframing"."products" DROP COLUMN "outside_height";
  ALTER TABLE "fuchsframing"."products" DROP COLUMN "face_width";`)
}
