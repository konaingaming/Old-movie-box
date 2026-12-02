ALTER TABLE "access_grants" ADD COLUMN "display_code" text;--> statement-breakpoint
CREATE UNIQUE INDEX "access_grants_display_code_idx" ON "access_grants" USING btree ("display_code");