CREATE TABLE "payment_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"visitor_hash" text NOT NULL,
	"claim_token" text NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"plan_id" text NOT NULL,
	"amount_pkr" integer NOT NULL,
	"duration_days" integer NOT NULL,
	"txn_id" text NOT NULL,
	"note" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"grant_id" integer,
	"decided_by" text,
	"decided_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "access_grants" ADD COLUMN "token" text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "payment_requests_txn_idx" ON "payment_requests" USING btree ("txn_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_requests_claim_idx" ON "payment_requests" USING btree ("claim_token");--> statement-breakpoint
CREATE INDEX "payment_requests_status_idx" ON "payment_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "payment_requests_visitor_idx" ON "payment_requests" USING btree ("visitor_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "access_grants_token_idx" ON "access_grants" USING btree ("token");