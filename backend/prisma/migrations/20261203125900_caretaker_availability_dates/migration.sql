CREATE TABLE "availability_dates" (
    "id" TEXT NOT NULL,
    "caretakerProfileId" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "availability_dates_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "availability_dates_caretakerProfileId_startDate_endDate_idx"
ON "availability_dates"("caretakerProfileId", "startDate", "endDate");

ALTER TABLE "availability_dates"
ADD CONSTRAINT "availability_dates_caretakerProfileId_fkey"
FOREIGN KEY ("caretakerProfileId") REFERENCES "caretaker_profiles"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
