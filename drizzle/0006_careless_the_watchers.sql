CREATE TABLE "film_watches" (
	"id" serial PRIMARY KEY NOT NULL,
	"visitor_hash" text NOT NULL,
	"user_id" text,
	"film_id" text NOT NULL,
	"film_title" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "film_watches_visitor_film_idx" ON "film_watches" USING btree ("visitor_hash","film_id");--> statement-breakpoint
CREATE INDEX "film_watches_visitor_idx" ON "film_watches" USING btree ("visitor_hash");--> statement-breakpoint
CREATE INDEX "film_watches_user_idx" ON "film_watches" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "film_watches_created_idx" ON "film_watches" USING btree ("created_at");