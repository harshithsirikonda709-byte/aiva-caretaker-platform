import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateBookingEndDate,
  calculateEstimatedTotal,
  dateOnly,
} from '../src/utils/booking-calculations.js';

test('booking end dates clamp to the final day of shorter months', () => {
  assert.equal(
    dateOnly(calculateBookingEndDate('2026-01-31', 1)),
    '2026-02-28',
  );
  assert.equal(
    dateOnly(calculateBookingEndDate('2024-01-31', 1)),
    '2024-02-29',
  );
  assert.equal(
    dateOnly(calculateBookingEndDate('2026-12-31', 2)),
    '2027-02-28',
  );
});

test('estimated totals use decimal arithmetic', () => {
  assert.equal(calculateEstimatedTotal(2499.99, 12).toString(), '29999.88');
});
