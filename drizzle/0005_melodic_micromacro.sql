ALTER TABLE "user" ADD COLUMN "account_code" text;--> statement-breakpoint
CREATE UNIQUE INDEX "user_account_code_idx" ON "user" USING btree ("account_code");