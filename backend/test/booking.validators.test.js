import assert from 'node:assert/strict';
import test from 'node:test';
import { bookingCreateSchema } from '../src/validators/booking.validators.js';

const bookingBody = {
  caretakerId: 'caretaker-profile-id',
  packageId: 'caretaker-profile-id-package-1',
  durationMonths: 3,
  startDate: '2026-02-28',
  preferredDay: 'Sat',
  preferredSlot: '9:00 AM - 12:00 PM',
};

test('booking requests accept each supported package duration', () => {
  for (const durationMonths of [1, 2, 3, 6, 9, 12]) {
    const result = bookingCreateSchema.safeParse({
      body: { ...bookingBody, durationMonths },
    });
    assert.equal(result.success, true);
  }
});

test('booking requests reject unsupported durations and invalid dates', () => {
  const invalidDuration = bookingCreateSchema.safeParse({
    body: { ...bookingBody, durationMonths: 4 },
  });
  const invalidDate = bookingCreateSchema.safeParse({
    body: { ...bookingBody, startDate: '2026-02-30' },
  });

  assert.equal(invalidDuration.success, false);
  assert.equal(invalidDate.success, false);
});

test('booking requests reject client-calculated prices and dates', () => {
  const result = bookingCreateSchema.safeParse({
    body: {
      ...bookingBody,
      endDate: '2026-05-28',
      monthlyPrice: 1,
      estimatedTotal: 3,
    },
  });

  assert.equal(result.success, false);
});
