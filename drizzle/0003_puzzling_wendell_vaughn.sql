ALTER TABLE "access_grants" ADD COLUMN "user_id" text;--> statement-breakpoint
ALTER TABLE "payment_requests" ADD COLUMN "user_id" text;--> statement-breakpoint
CREATE INDEX "access_grants_user_idx" ON "access_grants" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "payment_requests_user_idx" ON "payment_requests" USING btree ("user_id");