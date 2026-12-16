import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Order numbers come from a sequence so two orders arriving at once never get
// the same number, and numbers aren't reused after an order is deleted.
// Starts above every number already used (FF-1001 was the test order).
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`CREATE SEQUENCE IF NOT EXISTS "fuchsframing"."order_number_seq" START WITH 1002;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP SEQUENCE IF EXISTS "fuchsframing"."order_number_seq";`)
}
