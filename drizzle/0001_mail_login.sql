CREATE TABLE "mail_codes" (
	"address_hash" text PRIMARY KEY NOT NULL,
	"digest" text NOT NULL,
	"expires" timestamp with time zone NOT NULL,
	"attempts" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mail_users" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "mail_users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"address_hash" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "mail_users_address_hash_unique" UNIQUE("address_hash")
);
--> statement-breakpoint
CREATE TABLE "mail_quotas" (
	"key" text PRIMARY KEY NOT NULL,
	"count" bigint NOT NULL,
	"expires" timestamp with time zone NOT NULL
);
