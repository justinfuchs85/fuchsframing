import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "fuchsframing"."enum_quote_requests_priority" AS ENUM('rush', 'high', 'normal', 'low');
  CREATE TYPE "fuchsframing"."enum_quote_requests_face_width" AS ENUM('1', '1.5', '2');
  CREATE TYPE "fuchsframing"."enum_quote_requests_mat_border" AS ENUM('0', '2', '3');
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "priority" "fuchsframing"."enum_quote_requests_priority" DEFAULT 'normal';
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "face_width" "fuchsframing"."enum_quote_requests_face_width" DEFAULT '1.5';
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "mat_border" "fuchsframing"."enum_quote_requests_mat_border" DEFAULT '0';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "priority";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "face_width";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "mat_border";
  DROP TYPE "fuchsframing"."enum_quote_requests_priority";
  DROP TYPE "fuchsframing"."enum_quote_requests_face_width";
  DROP TYPE "fuchsframing"."enum_quote_requests_mat_border";`)
}
