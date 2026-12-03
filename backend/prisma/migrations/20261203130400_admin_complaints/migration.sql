CREATE TYPE "ComplaintStatus" AS ENUM ('OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED');
CREATE TYPE "ComplaintPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

CREATE TABLE "complaints" (
    "id" TEXT NOT NULL,
    "studentProfileId" TEXT NOT NULL,
    "caretakerProfileId" TEXT,
    "bookingId" TEXT,
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "ComplaintStatus" NOT NULL DEFAULT 'OPEN',
    "priority" "ComplaintPriority" NOT NULL DEFAULT 'NORMAL',
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "complaints_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "complaints_status_priority_createdAt_idx"
ON "complaints"("status", "priority", "createdAt");
CREATE INDEX "complaints_studentProfileId_createdAt_idx"
ON "complaints"("studentProfileId", "createdAt");
CREATE INDEX "complaints_caretakerProfileId_createdAt_idx"
ON "complaints"("caretakerProfileId", "createdAt");

ALTER TABLE "complaints"
ADD CONSTRAINT "complaints_studentProfileId_fkey"
FOREIGN KEY ("studentProfileId") REFERENCES "student_profiles"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "complaints"
ADD CONSTRAINT "complaints_caretakerProfileId_fkey"
FOREIGN KEY ("caretakerProfileId") REFERENCES "caretaker_profiles"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "complaints"
ADD CONSTRAINT "complaints_bookingId_fkey"
FOREIGN KEY ("bookingId") REFERENCES "bookings"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
