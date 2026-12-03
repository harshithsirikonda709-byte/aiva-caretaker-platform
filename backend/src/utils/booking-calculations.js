import { Prisma } from '@prisma/client';

export function calculateBookingEndDate(startDate, durationMonths) {
  const [year, month, day] = startDate.split('-').map(Number);
  const targetMonth = month - 1 + durationMonths;
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = targetMonth % 12;
  const finalDayOfTargetMonth = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0),
  ).getUTCDate();

  return new Date(
    Date.UTC(
      targetYear,
      normalizedMonth,
      Math.min(day, finalDayOfTargetMonth),
    ),
  );
}

export function calculateEstimatedTotal(monthlyPrice, durationMonths) {
  return new Prisma.Decimal(String(monthlyPrice))
    .mul(durationMonths)
    .toDecimalPlaces(2);
}

export function dateOnly(date) {
  return date.toISOString().slice(0, 10);
}
