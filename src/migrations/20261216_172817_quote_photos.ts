import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "fuchsframing"."quote_photos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumb_url" varchar,
  	"sizes_thumb_width" numeric,
  	"sizes_thumb_height" numeric,
  	"sizes_thumb_mime_type" varchar,
  	"sizes_thumb_filesize" numeric,
  	"sizes_thumb_filename" varchar
  );
  
  ALTER TABLE "fuchsframing"."quote_requests" DROP CONSTRAINT "quote_requests_artwork_photo_id_media_id_fk";
  
  ALTER TABLE "fuchsframing"."media" ADD COLUMN IF NOT EXISTS "_objectkey" varchar; -- also added by 20261214_140900_media_objectkey
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD COLUMN "quote_photos_id" integer;
  CREATE INDEX "quote_photos_updated_at_idx" ON "fuchsframing"."quote_photos" USING btree ("updated_at");
  CREATE INDEX "quote_photos_created_at_idx" ON "fuchsframing"."quote_photos" USING btree ("created_at");
  CREATE UNIQUE INDEX "quote_photos_filename_idx" ON "fuchsframing"."quote_photos" USING btree ("filename");
  CREATE INDEX "quote_photos_sizes_thumb_sizes_thumb_filename_idx" ON "fuchsframing"."quote_photos" USING btree ("sizes_thumb_filename");
  ALTER TABLE "fuchsframing"."quote_requests" ADD CONSTRAINT "quote_requests_artwork_photo_id_quote_photos_id_fk" FOREIGN KEY ("artwork_photo_id") REFERENCES "fuchsframing"."quote_photos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_quote_photos_fk" FOREIGN KEY ("quote_photos_id") REFERENCES "fuchsframing"."quote_photos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_quote_photos_id_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("quote_photos_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fuchsframing"."quote_photos" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "fuchsframing"."quote_photos" CASCADE;
  ALTER TABLE "fuchsframing"."quote_requests" DROP CONSTRAINT "quote_requests_artwork_photo_id_quote_photos_id_fk";
  
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_quote_photos_fk";
  
  DROP INDEX "fuchsframing"."payload_locked_documents_rels_quote_photos_id_idx";
  ALTER TABLE "fuchsframing"."quote_requests" ADD CONSTRAINT "quote_requests_artwork_photo_id_media_id_fk" FOREIGN KEY ("artwork_photo_id") REFERENCES "fuchsframing"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" DROP COLUMN "quote_photos_id";`)
}
