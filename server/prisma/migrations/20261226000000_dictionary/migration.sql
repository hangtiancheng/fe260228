-- Fail atomically on duplicate keys or malformed ranks. Never drop learning records.
BEGIN;
CREATE UNIQUE INDEX "WordBook_word_key" ON "WordBook"("word");
CREATE UNIQUE INDEX "Course_value_key" ON "Course"("value");
ALTER TABLE "WordBook" ALTER COLUMN "frq" TYPE INTEGER
  USING NULLIF(NULLIF(trim("frq"), '')::integer, 0);
ALTER TABLE "WordBook" ADD CONSTRAINT "WordBook_frq_positive" CHECK ("frq" > 0);
DROP INDEX "WordBook_word_idx";
CREATE INDEX "WordBook_frq_id_idx" ON "WordBook"("frq", "id");
CREATE INDEX "WordBookRecord_userId_createdAt_idx" ON "WordBookRecord"("userId", "createdAt");
COMMIT;
