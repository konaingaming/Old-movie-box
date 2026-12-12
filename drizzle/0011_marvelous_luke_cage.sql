CREATE TABLE "outbound_clicks" (
	"id" serial PRIMARY KEY NOT NULL,
	"provider" text NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"source" text DEFAULT '' NOT NULL,
	"destination" text NOT NULL,
	"visitor_hash" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "outbound_clicks_created_at_idx" ON "outbound_clicks" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "outbound_clicks_provider_idx" ON "outbound_clicks" USING btree ("provider");