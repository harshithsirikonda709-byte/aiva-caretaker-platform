ALTER TABLE "caretaker_profiles"
ADD COLUMN "neighborhood" TEXT,
ADD COLUMN "startingPrice" DECIMAL(10,2);

UPDATE "caretaker_profiles" AS caretaker
SET "startingPrice" = (
  SELECT MIN((package->>'monthlyPrice')::DECIMAL(10,2))
  FROM jsonb_array_elements(
    CASE
      WHEN jsonb_typeof(caretaker."monthlyPrices") = 'array'
        THEN caretaker."monthlyPrices"
      ELSE '[]'::jsonb
    END
  ) AS packages(package)
  WHERE package->>'monthlyPrice' ~ '^[0-9]+([.][0-9]{1,2})?$'
);

CREATE INDEX "caretaker_profiles_verificationStatus_startingPrice_experienceYears_idx"
ON "caretaker_profiles"("verificationStatus", "startingPrice", "experienceYears");
