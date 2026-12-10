ALTER TABLE "access_codes" ADD COLUMN "expires_at" timestamp;--> statement-breakpoint
CREATE INDEX "access_codes_expires_idx" ON "access_codes" USING btree ("expires_at");