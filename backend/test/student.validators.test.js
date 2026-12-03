import assert from 'node:assert/strict';
import test from 'node:test';
import { requireRole } from '../src/middleware/require-role.js';
import {
  studentProfileUpdateSchema,
  studentComplaintCreateSchema,
  studentReviewCreateSchema,
} from '../src/validators/student.validators.js';

test('student profile updates accept supported fields and nullable values', () => {
  const result = studentProfileUpdateSchema.safeParse({
    body: {
      name: '  Asha Rao ',
      university: 'North University',
      city: 'Pune',
      country: 'India',
      language: 'Hindi',
      budget: 3500,
      preferences: { dietary: ['vegetarian'] },
      emergencyContact: { name: 'Maya Rao', phone: '+91 9876543210' },
    },
  });

  assert.equal(result.success, true);
  assert.equal(result.data.body.name, 'Asha Rao');
  assert.equal(result.data.body.city, 'Pune');
});

test('student profile updates reject empty and unknown fields', () => {
  assert.equal(studentProfileUpdateSchema.safeParse({ body: {} }).success, false);
  assert.equal(
    studentProfileUpdateSchema.safeParse({
      body: { role: 'ADMIN' },
    }).success,
    false,
  );
});

test('student profile budgets allow null and reject precision beyond cents', () => {
  const clearedBudget = studentProfileUpdateSchema.safeParse({
    body: { budget: null },
  });
  const excessivePrecision = studentProfileUpdateSchema.safeParse({
    body: { budget: 3500.001 },
  });

  assert.equal(clearedBudget.success, true);
  assert.equal(excessivePrecision.success, false);
});

test('student-only route guard rejects other roles', () => {
  let error;
  const next = (value) => {
    error = value;
  };

  requireRole('STUDENT')({ auth: { role: 'CARETAKER' } }, {}, next);

  assert.equal(error.statusCode, 403);
});

test('student reviews accept ratings from 1 to 5 with an optional comment', () => {
  for (const rating of [1, 2, 3, 4, 5]) {
    assert.equal(
      studentReviewCreateSchema.safeParse({
        params: { bookingId: 'booking-id' },
        body: { rating },
      }).success,
      true,
    );
  }

  const withComment = studentReviewCreateSchema.safeParse({
    params: { bookingId: 'booking-id' },
    body: { rating: 5, comment: '  Great care.  ' },
  });
  assert.equal(withComment.success, true);
  assert.equal(withComment.data.body.comment, 'Great care.');
});

test('student reviews reject invalid ratings, blank comments, and extra fields', () => {
  for (const body of [
    { rating: 0 },
    { rating: 6 },
    { rating: 4.5 },
    { rating: 5, comment: '   ' },
    { rating: 5, caretakerProfileId: 'untrusted-id' },
  ]) {
    assert.equal(
      studentReviewCreateSchema.safeParse({
        params: { bookingId: 'booking-id' },
        body,
      }).success,
      false,
    );
  }
});

test('student complaint intake validates required text and optional references', () => {
  const valid = studentComplaintCreateSchema.safeParse({
    body: {
      subject: 'Scheduling concern',
      description: 'The caretaker did not arrive as planned.',
      bookingId: 'booking-id',
    },
  });
  const invalid = studentComplaintCreateSchema.safeParse({
    body: { subject: '  ', description: 'Missing subject.' },
  });
  assert.equal(valid.success, true);
  assert.equal(invalid.success, false);
});
