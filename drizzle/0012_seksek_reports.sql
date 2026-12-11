CREATE TABLE IF NOT EXISTS "seksek_reports" (
  "kind" text NOT NULL,
  "target" text NOT NULL,
  "reporter_id" uuid NOT NULL REFERENCES "seksek_players"("id") ON DELETE CASCADE,
  "reason" text NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  PRIMARY KEY ("kind", "target", "reporter_id")
);
CREATE INDEX IF NOT EXISTS "seksek_reports_created_idx" ON "seksek_reports" ("created_at");
ALTER TABLE "seksek_maps" ADD COLUMN IF NOT EXISTS "reports" integer DEFAULT 0 NOT NULL
