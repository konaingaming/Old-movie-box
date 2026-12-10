CREATE TABLE "code_redemptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"source" text DEFAULT 'access' NOT NULL,
	"result" text NOT NULL,
	"plan_id" text,
	"visitor_hash" text NOT NULL,
	"user_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "code_redemptions_created_idx" ON "code_redemptions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "code_redemptions_code_idx" ON "code_redemptions" USING btree ("code");--> statement-breakpoint
CREATE INDEX "code_redemptions_result_idx" ON "code_redemptions" USING btree ("result");