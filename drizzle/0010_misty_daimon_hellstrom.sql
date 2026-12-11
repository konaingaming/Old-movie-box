ALTER TABLE "advertisements" ADD COLUMN "html" text;--> statement-breakpoint
ALTER TABLE "advertisements" ADD COLUMN "status" text DEFAULT 'approved' NOT NULL;--> statement-breakpoint
ALTER TABLE "advertisements" ADD COLUMN "requester_name" text;--> statement-breakpoint
ALTER TABLE "advertisements" ADD COLUMN "requester_email" text;