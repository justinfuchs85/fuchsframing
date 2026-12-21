import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "fuchsframing"."enum_frames_wood" AS ENUM('walnut', 'cherry', 'oak', 'maple', 'other');
  CREATE TYPE "fuchsframing"."enum_frames_spline_wood" AS ENUM('walnut', 'cherry', 'oak', 'maple', 'other');
  CREATE TYPE "fuchsframing"."enum_frames_frame_type" AS ENUM('picture', 'float', 'album', 'shadowbox', 'other');
  CREATE TABLE "fuchsframing"."frames_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."frames" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote_id" integer,
  	"product_id" integer,
  	"wood" "fuchsframing"."enum_frames_wood",
  	"spline_wood" "fuchsframing"."enum_frames_spline_wood",
  	"frame_type" "fuchsframing"."enum_frames_frame_type",
  	"opening_width" numeric,
  	"opening_height" numeric,
  	"canvas_depth" numeric,
  	"art_width" numeric,
  	"art_height" numeric,
  	"outside_width" numeric,
  	"outside_height" numeric,
  	"face_width" numeric,
  	"finish" varchar DEFAULT 'Hand-rubbed oil',
  	"date_made" timestamp(3) with time zone,
  	"story" varchar,
  	"private_notes" varchar,
  	"frame_number" numeric,
  	"published" boolean DEFAULT true,
  	"tag_written" boolean DEFAULT false,
  	"order_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."frame_care" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"care" varchar DEFAULT 'Dust it with a soft, dry cloth. Skip the furniture spray.
  Hang it away from direct sun, heat vents and steamy bathrooms. Wood moves when the air changes a lot.
  If the wood starts to look dry, rub in a thin coat of clear paste wax and buff it off.',
  	"glazing" varchar DEFAULT 'Clean the acrylic with a microfiber cloth and a cleaner made for plastic. Window cleaners with ammonia can cloud it.',
  	"swap_picture" varchar DEFAULT 'Lay the frame face down on a towel.
  Bend up or pull the points that hold the backing board. If there is a paper cover, slit it along the edge first.
  Lift out the backing and the old art.
  Wipe any dust off the inside of the acrylic, then lay the new art in face down.
  Put the backing on top and press the points back into place.',
  	"swap_float" varchar DEFAULT 'Lay the frame face down on a towel. The canvas is held by screws through the ledge on the back.
  Support the canvas and take out the screws.
  Set the new canvas in, face down. It needs to be the same size and depth as the old one.
  Even up the gap on all four sides.
  Put the screws back by hand. Snug is enough.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD COLUMN "frames_id" integer;
  ALTER TABLE "fuchsframing"."frames_photos" ADD CONSTRAINT "frames_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fuchsframing"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."frames_photos" ADD CONSTRAINT "frames_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fuchsframing"."frames"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."frames" ADD CONSTRAINT "frames_quote_id_quote_requests_id_fk" FOREIGN KEY ("quote_id") REFERENCES "fuchsframing"."quote_requests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."frames" ADD CONSTRAINT "frames_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "fuchsframing"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."frames" ADD CONSTRAINT "frames_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "fuchsframing"."orders"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "frames_photos_order_idx" ON "fuchsframing"."frames_photos" USING btree ("_order");
  CREATE INDEX "frames_photos_parent_id_idx" ON "fuchsframing"."frames_photos" USING btree ("_parent_id");
  CREATE INDEX "frames_photos_image_idx" ON "fuchsframing"."frames_photos" USING btree ("image_id");
  CREATE INDEX "frames_quote_idx" ON "fuchsframing"."frames" USING btree ("quote_id");
  CREATE INDEX "frames_product_idx" ON "fuchsframing"."frames" USING btree ("product_id");
  CREATE UNIQUE INDEX "frames_frame_number_idx" ON "fuchsframing"."frames" USING btree ("frame_number");
  CREATE INDEX "frames_order_idx" ON "fuchsframing"."frames" USING btree ("order_id");
  CREATE INDEX "frames_updated_at_idx" ON "fuchsframing"."frames" USING btree ("updated_at");
  CREATE INDEX "frames_created_at_idx" ON "fuchsframing"."frames" USING btree ("created_at");
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_frames_fk" FOREIGN KEY ("frames_id") REFERENCES "fuchsframing"."frames"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_frames_id_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("frames_id");
  -- Frame numbers come from a sequence so one is never reused, even after a delete.
  CREATE SEQUENCE IF NOT EXISTS "fuchsframing"."frame_number_seq" START WITH 1;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fuchsframing"."frames_photos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fuchsframing"."frames" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fuchsframing"."frame_care" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "fuchsframing"."frames_photos" CASCADE;
  DROP TABLE "fuchsframing"."frames" CASCADE;
  DROP TABLE "fuchsframing"."frame_care" CASCADE;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_frames_fk";
  
  DROP INDEX "fuchsframing"."payload_locked_documents_rels_frames_id_idx";
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" DROP COLUMN "frames_id";
  DROP TYPE "fuchsframing"."enum_frames_wood";
  DROP TYPE "fuchsframing"."enum_frames_spline_wood";
  DROP TYPE "fuchsframing"."enum_frames_frame_type";
  DROP SEQUENCE IF EXISTS "fuchsframing"."frame_number_seq";`)
}
