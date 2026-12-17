import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "fuchsframing"."pricing" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"lumber_walnut" numeric DEFAULT 43.33,
  	"lumber_cherry" numeric DEFAULT 21.33,
  	"lumber_oak" numeric DEFAULT 15.33,
  	"lumber_maple" numeric DEFAULT 19.33,
  	"waste_pct" numeric DEFAULT 35,
  	"stock_thickness" numeric DEFAULT 1,
  	"rip_allowance" numeric DEFAULT 0.25,
  	"glazing_per_sq_in" numeric DEFAULT 0.025,
  	"mat_per_sq_in" numeric DEFAULT 0.0125,
  	"backing_per_sq_in" numeric DEFAULT 0.0077,
  	"spline_cost" numeric DEFAULT 0.5,
  	"hardware_per_frame" numeric DEFAULT 1.5,
  	"finish_per_frame" numeric DEFAULT 2.5,
  	"overhead_per_frame" numeric DEFAULT 3,
  	"packaging_per_shipment" numeric DEFAULT 6,
  	"hourly_rate" numeric DEFAULT 30,
  	"setup_hours" numeric DEFAULT 1,
  	"hours_per_frame" numeric DEFAULT 1,
  	"hours_per_foot" numeric DEFAULT 0.08,
  	"mat_hours" numeric DEFAULT 0.25,
  	"stripe_pct" numeric DEFAULT 2.9,
  	"stripe_fixed" numeric DEFAULT 0.3,
  	"profit_pct" numeric DEFAULT 15,
  	"round_to" numeric DEFAULT 5,
  	"market_low_per_u_i" numeric DEFAULT 2,
  	"market_high_per_u_i" numeric DEFAULT 5,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "fuchsframing"."pricing" CASCADE;`)
}
