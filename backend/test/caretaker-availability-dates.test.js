import assert from 'node:assert/strict';
import test from 'node:test';
import {
  availabilityDateCreateSchema,
  availabilityDateUpdateSchema,
} from '../src/validators/caretaker.validators.js';

test('availability date ranges accept valid calendar dates', () => {
  const result = availabilityDateCreateSchema.safeParse({
    body: { startDate: '2026-12-03', endDate: '2026-12-31' },
  });
  assert.equal(result.success, true);
});

test('availability date ranges reject invalid dates and reversed ranges', () => {
  for (const body of [
    { startDate: '2026-02-30', endDate: '2026-03-01' },
    { startDate: '2026-12-04', endDate: '2026-12-03' },
  ]) {
    assert.equal(
      availabilityDateCreateSchema.safeParse({ body }).success,
      false,
    );
  }
});

test('availability date updates require a valid non-empty patch', () => {
  const valid = availabilityDateUpdateSchema.safeParse({
    params: { availabilityDateId: 'date-id' },
    body: { endDate: '2026-12-30' },
  });
  const empty = availabilityDateUpdateSchema.safeParse({
    params: { availabilityDateId: 'date-id' },
    body: {},
  });

  assert.equal(valid.success, true);
  assert.equal(empty.success, false);
});
