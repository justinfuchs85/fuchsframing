import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE SCHEMA IF NOT EXISTS "fuchsframing";
   CREATE TYPE "fuchsframing"."enum_products_wood" AS ENUM('walnut', 'cherry', 'oak', 'maple', 'other');
  CREATE TYPE "fuchsframing"."enum_products_collection" AS ENUM('picture', 'float', 'album', 'irregular');
  CREATE TYPE "fuchsframing"."enum_products_availability" AS ENUM('in-stock', 'made-to-order', 'quote');
  CREATE TYPE "fuchsframing"."enum_orders_status" AS ENUM('paid', 'building', 'ready', 'shipped', 'complete', 'cancelled');
  CREATE TYPE "fuchsframing"."enum_orders_fulfillment" AS ENUM('ship', 'pickup');
  CREATE TYPE "fuchsframing"."enum_quote_requests_status" AS ENUM('new', 'quoted', 'paid', 'closed');
  CREATE TYPE "fuchsframing"."enum_quote_requests_artwork_type" AS ENUM('print', 'canvas', 'paper', 'object', 'unsure');
  CREATE TYPE "fuchsframing"."enum_quote_requests_wood_preference" AS ENUM('walnut', 'cherry', 'oak', 'maple', 'other', 'help');
  CREATE TABLE "fuchsframing"."products_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."products_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "fuchsframing"."products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar,
  	"price" numeric NOT NULL,
  	"compare_at_price" numeric,
  	"price_is_from" boolean DEFAULT false,
  	"wood" "fuchsframing"."enum_products_wood" NOT NULL,
  	"collection" "fuchsframing"."enum_products_collection" DEFAULT 'picture' NOT NULL,
  	"size" varchar,
  	"availability" "fuchsframing"."enum_products_availability" DEFAULT 'in-stock',
  	"stock" numeric DEFAULT 1,
  	"lead_time" varchar,
  	"summary" varchar,
  	"description" jsonb,
  	"weight_lbs" numeric,
  	"published" boolean DEFAULT true,
  	"featured" boolean DEFAULT false,
  	"sort_order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."orders_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"title" varchar,
  	"quantity" numeric,
  	"unit_price" numeric
  );
  
  CREATE TABLE "fuchsframing"."orders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_number" varchar NOT NULL,
  	"status" "fuchsframing"."enum_orders_status" DEFAULT 'paid',
  	"customer_name" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"subtotal" numeric,
  	"shipping" numeric,
  	"tax" numeric,
  	"total" numeric,
  	"fulfillment" "fuchsframing"."enum_orders_fulfillment",
  	"shipping_address" varchar,
  	"tracking_number" varchar,
  	"quote_id" integer,
  	"notes" varchar,
  	"stripe_session_id" varchar,
  	"stripe_payment_intent" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."quote_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "fuchsframing"."enum_quote_requests_status" DEFAULT 'new',
  	"quoted_price" numeric,
  	"quote_title" varchar,
  	"payment_link" varchar,
  	"stripe_payment_link_id" varchar,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"artwork_type" "fuchsframing"."enum_quote_requests_artwork_type",
  	"artwork_size" varchar,
  	"wood_preference" "fuchsframing"."enum_quote_requests_wood_preference",
  	"needed_by" varchar,
  	"pickup" boolean,
  	"message" varchar,
  	"artwork_photo_id" integer,
  	"private_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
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
  	"sizes_thumb_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar
  );
  
  CREATE TABLE "fuchsframing"."users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "fuchsframing"."payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer,
  	"orders_id" integer,
  	"quote_requests_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "fuchsframing"."payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "fuchsframing"."payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fuchsframing"."home_page_process" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "fuchsframing"."home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"headline" varchar DEFAULT 'Frames made from real wood, one at a time.',
  	"intro" varchar DEFAULT 'Walnut, cherry, oak and maple, cut and joined by hand in Grand Rapids. Pick one from the shop, or send me your art and I will build a frame for it.',
  	"hero_image_id" integer,
  	"custom_headline" varchar DEFAULT 'Have something that needs a frame?',
  	"custom_body" varchar DEFAULT 'Prints, canvases, a kid’s drawing, a jersey. Send a photo and the size, and I will reply with a price and a wood recommendation.',
  	"custom_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "fuchsframing"."about_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"headline" varchar DEFAULT 'A one-person shop in Grand Rapids.',
  	"photo_id" integer,
  	"body" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "fuchsframing"."settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"announcement" varchar,
  	"contact_email" varchar,
  	"instagram" varchar,
  	"shipping_rate" numeric DEFAULT 15,
  	"free_shipping_over" numeric,
  	"local_pickup" boolean DEFAULT true,
  	"shop_closed" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "fuchsframing"."products_images" ADD CONSTRAINT "products_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fuchsframing"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."products_images" ADD CONSTRAINT "products_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fuchsframing"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."products_details" ADD CONSTRAINT "products_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fuchsframing"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."orders_items" ADD CONSTRAINT "orders_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "fuchsframing"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."orders_items" ADD CONSTRAINT "orders_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fuchsframing"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."orders" ADD CONSTRAINT "orders_quote_id_quote_requests_id_fk" FOREIGN KEY ("quote_id") REFERENCES "fuchsframing"."quote_requests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."quote_requests" ADD CONSTRAINT "quote_requests_artwork_photo_id_media_id_fk" FOREIGN KEY ("artwork_photo_id") REFERENCES "fuchsframing"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fuchsframing"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "fuchsframing"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "fuchsframing"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "fuchsframing"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_quote_requests_fk" FOREIGN KEY ("quote_requests_id") REFERENCES "fuchsframing"."quote_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "fuchsframing"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "fuchsframing"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "fuchsframing"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "fuchsframing"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."home_page_process" ADD CONSTRAINT "home_page_process_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fuchsframing"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."home_page_process" ADD CONSTRAINT "home_page_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fuchsframing"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fuchsframing"."home_page" ADD CONSTRAINT "home_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "fuchsframing"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."home_page" ADD CONSTRAINT "home_page_custom_image_id_media_id_fk" FOREIGN KEY ("custom_image_id") REFERENCES "fuchsframing"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fuchsframing"."about_page" ADD CONSTRAINT "about_page_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "fuchsframing"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_images_order_idx" ON "fuchsframing"."products_images" USING btree ("_order");
  CREATE INDEX "products_images_parent_id_idx" ON "fuchsframing"."products_images" USING btree ("_parent_id");
  CREATE INDEX "products_images_image_idx" ON "fuchsframing"."products_images" USING btree ("image_id");
  CREATE INDEX "products_details_order_idx" ON "fuchsframing"."products_details" USING btree ("_order");
  CREATE INDEX "products_details_parent_id_idx" ON "fuchsframing"."products_details" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "products_slug_idx" ON "fuchsframing"."products" USING btree ("slug");
  CREATE INDEX "products_updated_at_idx" ON "fuchsframing"."products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "fuchsframing"."products" USING btree ("created_at");
  CREATE INDEX "orders_items_order_idx" ON "fuchsframing"."orders_items" USING btree ("_order");
  CREATE INDEX "orders_items_parent_id_idx" ON "fuchsframing"."orders_items" USING btree ("_parent_id");
  CREATE INDEX "orders_items_product_idx" ON "fuchsframing"."orders_items" USING btree ("product_id");
  CREATE UNIQUE INDEX "orders_order_number_idx" ON "fuchsframing"."orders" USING btree ("order_number");
  CREATE INDEX "orders_quote_idx" ON "fuchsframing"."orders" USING btree ("quote_id");
  CREATE UNIQUE INDEX "orders_stripe_session_id_idx" ON "fuchsframing"."orders" USING btree ("stripe_session_id");
  CREATE INDEX "orders_updated_at_idx" ON "fuchsframing"."orders" USING btree ("updated_at");
  CREATE INDEX "orders_created_at_idx" ON "fuchsframing"."orders" USING btree ("created_at");
  CREATE INDEX "quote_requests_artwork_photo_idx" ON "fuchsframing"."quote_requests" USING btree ("artwork_photo_id");
  CREATE INDEX "quote_requests_updated_at_idx" ON "fuchsframing"."quote_requests" USING btree ("updated_at");
  CREATE INDEX "quote_requests_created_at_idx" ON "fuchsframing"."quote_requests" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "fuchsframing"."media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "fuchsframing"."media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "fuchsframing"."media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumb_sizes_thumb_filename_idx" ON "fuchsframing"."media" USING btree ("sizes_thumb_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "fuchsframing"."media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "fuchsframing"."media" USING btree ("sizes_large_filename");
  CREATE INDEX "users_sessions_order_idx" ON "fuchsframing"."users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "fuchsframing"."users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "fuchsframing"."users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "fuchsframing"."users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "fuchsframing"."users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "fuchsframing"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "fuchsframing"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "fuchsframing"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "fuchsframing"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("products_id");
  CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("orders_id");
  CREATE INDEX "payload_locked_documents_rels_quote_requests_id_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("quote_requests_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "fuchsframing"."payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "fuchsframing"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "fuchsframing"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "fuchsframing"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "fuchsframing"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "fuchsframing"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "fuchsframing"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "fuchsframing"."payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "fuchsframing"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "fuchsframing"."payload_migrations" USING btree ("created_at");
  CREATE INDEX "home_page_process_order_idx" ON "fuchsframing"."home_page_process" USING btree ("_order");
  CREATE INDEX "home_page_process_parent_id_idx" ON "fuchsframing"."home_page_process" USING btree ("_parent_id");
  CREATE INDEX "home_page_process_image_idx" ON "fuchsframing"."home_page_process" USING btree ("image_id");
  CREATE INDEX "home_page_hero_image_idx" ON "fuchsframing"."home_page" USING btree ("hero_image_id");
  CREATE INDEX "home_page_custom_image_idx" ON "fuchsframing"."home_page" USING btree ("custom_image_id");
  CREATE INDEX "about_page_photo_idx" ON "fuchsframing"."about_page" USING btree ("photo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "fuchsframing"."products_images" CASCADE;
  DROP TABLE "fuchsframing"."products_details" CASCADE;
  DROP TABLE "fuchsframing"."products" CASCADE;
  DROP TABLE "fuchsframing"."orders_items" CASCADE;
  DROP TABLE "fuchsframing"."orders" CASCADE;
  DROP TABLE "fuchsframing"."quote_requests" CASCADE;
  DROP TABLE "fuchsframing"."media" CASCADE;
  DROP TABLE "fuchsframing"."users_sessions" CASCADE;
  DROP TABLE "fuchsframing"."users" CASCADE;
  DROP TABLE "fuchsframing"."payload_kv" CASCADE;
  DROP TABLE "fuchsframing"."payload_locked_documents" CASCADE;
  DROP TABLE "fuchsframing"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "fuchsframing"."payload_preferences" CASCADE;
  DROP TABLE "fuchsframing"."payload_preferences_rels" CASCADE;
  DROP TABLE "fuchsframing"."payload_migrations" CASCADE;
  DROP TABLE "fuchsframing"."home_page_process" CASCADE;
  DROP TABLE "fuchsframing"."home_page" CASCADE;
  DROP TABLE "fuchsframing"."about_page" CASCADE;
  DROP TABLE "fuchsframing"."settings" CASCADE;
  DROP TYPE "fuchsframing"."enum_products_wood";
  DROP TYPE "fuchsframing"."enum_products_collection";
  DROP TYPE "fuchsframing"."enum_products_availability";
  DROP TYPE "fuchsframing"."enum_orders_status";
  DROP TYPE "fuchsframing"."enum_orders_fulfillment";
  DROP TYPE "fuchsframing"."enum_quote_requests_status";
  DROP TYPE "fuchsframing"."enum_quote_requests_artwork_type";
  DROP TYPE "fuchsframing"."enum_quote_requests_wood_preference";`)
}
