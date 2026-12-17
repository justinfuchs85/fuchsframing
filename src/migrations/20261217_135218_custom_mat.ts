import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "fuchsframing"."enum_quote_requests_mat_weight" AS ENUM('0', '0.25', '0.5', '1');
  ALTER TYPE "fuchsframing"."enum_quote_requests_mat_border" ADD VALUE 'custom';
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "mat_frame_size" varchar;
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "mat_weight" "fuchsframing"."enum_quote_requests_mat_weight" DEFAULT '0';
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "frame_size" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fuchsframing"."quote_requests" ALTER COLUMN "mat_border" SET DATA TYPE text;
  ALTER TABLE "fuchsframing"."quote_requests" ALTER COLUMN "mat_border" SET DEFAULT '0'::text;
  DROP TYPE "fuchsframing"."enum_quote_requests_mat_border";
  CREATE TYPE "fuchsframing"."enum_quote_requests_mat_border" AS ENUM('0', '2', '3');
  ALTER TABLE "fuchsframing"."quote_requests" ALTER COLUMN "mat_border" SET DEFAULT '0'::"fuchsframing"."enum_quote_requests_mat_border";
  ALTER TABLE "fuchsframing"."quote_requests" ALTER COLUMN "mat_border" SET DATA TYPE "fuchsframing"."enum_quote_requests_mat_border" USING "mat_border"::"fuchsframing"."enum_quote_requests_mat_border";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "mat_frame_size";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "mat_weight";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "frame_size";
  DROP TYPE "fuchsframing"."enum_quote_requests_mat_weight";`)
}
