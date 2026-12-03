ALTER TABLE "student_profiles"
ADD COLUMN "university" TEXT,
ADD COLUMN "city" TEXT,
ADD COLUMN "country" TEXT,
ADD COLUMN "language" TEXT,
ADD COLUMN "budget" DECIMAL(10,2),
ADD COLUMN "preferences" JSONB;
