CREATE TABLE "article_comments" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "article_comments_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"uid" bigint NOT NULL,
	"login" text NOT NULL,
	"body" varchar(1000) NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "article_likes" (
	"slug" text NOT NULL,
	"uid" bigint NOT NULL,
	CONSTRAINT "article_likes_slug_uid_pk" PRIMARY KEY("slug","uid")
);
--> statement-breakpoint
CREATE TABLE "comment_limits" (
	"uid" bigint PRIMARY KEY NOT NULL,
	"last_post" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "visitor_sessions" (
	"token" text PRIMARY KEY NOT NULL,
	"uid" bigint NOT NULL,
	"login" text NOT NULL,
	"expires" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "article_thread" ON "article_comments" USING btree ("slug","id");--> statement-breakpoint
CREATE INDEX "visitor_expiry" ON "visitor_sessions" USING btree ("expires");