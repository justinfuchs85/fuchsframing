import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "fuchsframing"."enum_quote_requests_frame_type" AS ENUM('picture', 'float', 'album', 'shadowbox', 'other');
  CREATE TYPE "fuchsframing"."enum_quote_requests_quoted_wood" AS ENUM('walnut', 'cherry', 'oak', 'maple', 'other');
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "review_url" varchar;
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "frame_type" "fuchsframing"."enum_quote_requests_frame_type";
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "final_size" varchar;
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "quoted_wood" "fuchsframing"."enum_quote_requests_quoted_wood";
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "ready_by" timestamp(3) with time zone;
  ALTER TABLE "fuchsframing"."quote_requests" ADD COLUMN "review_token" varchar;
  CREATE UNIQUE INDEX "quote_requests_review_token_idx" ON "fuchsframing"."quote_requests" USING btree ("review_token");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "fuchsframing"."quote_requests_review_token_idx";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "review_url";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "frame_type";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "final_size";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "quoted_wood";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "ready_by";
  ALTER TABLE "fuchsframing"."quote_requests" DROP COLUMN "review_token";
  DROP TYPE "fuchsframing"."enum_quote_requests_frame_type";
  DROP TYPE "fuchsframing"."enum_quote_requests_quoted_wood";`)
}
