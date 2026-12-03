import assert from 'node:assert/strict';
import test from 'node:test';
import { requireRole } from '../src/middleware/require-role.js';
import {
  adminBookingStatusSchema,
  adminComplaintUpdateSchema,
  adminReviewListQuerySchema,
  adminReviewVisibilitySchema,
  adminStudentListQuerySchema,
  adminUserStatusSchema,
} from '../src/validators/admin.validators.js';

test('admin student filters validate and transform account status', () => {
  const result = adminStudentListQuerySchema.safeParse({
    query: { search: '  Asha ', isActive: 'false', page: '2' },
  });
  assert.equal(result.success, true);
  assert.equal(result.data.query.search, 'Asha');
  assert.equal(result.data.query.isActive, false);
  assert.equal(result.data.query.page, 2);
});

test('admin account status updates accept only boolean active state', () => {
  const valid = adminUserStatusSchema.safeParse({
    params: { userId: 'student-id' },
    body: { isActive: false },
  });
  const invalid = adminUserStatusSchema.safeParse({
    params: { userId: 'student-id' },
    body: { isActive: 'false' },
  });
  assert.equal(valid.success, true);
  assert.equal(invalid.success, false);
});

test('admin status mutations reject unsupported booking and complaint fields', () => {
  const booking = adminBookingStatusSchema.safeParse({
    params: { bookingId: 'booking-id' },
    body: { status: 'ACCEPTED' },
  });
  const emptyComplaint = adminComplaintUpdateSchema.safeParse({
    params: { complaintId: 'complaint-id' },
    body: {},
  });
  const validComplaint = adminComplaintUpdateSchema.safeParse({
    params: { complaintId: 'complaint-id' },
    body: { status: 'IN_REVIEW', priority: 'HIGH', adminNotes: 'Reviewing.' },
  });
  assert.equal(booking.success, false);
  assert.equal(emptyComplaint.success, false);
  assert.equal(validComplaint.success, true);
});

test('admin review listing and visibility updates validate filters and payloads', () => {
  const validQuery = adminReviewListQuerySchema.safeParse({
    query: { isVisible: 'false', page: '2', search: '  care ' },
  });
  const invalidQuery = adminReviewListQuerySchema.safeParse({
    query: { isVisible: 'yes' },
  });
  const validUpdate = adminReviewVisibilitySchema.safeParse({
    params: { reviewId: 'review-id' },
    body: { isVisible: false },
  });
  const invalidUpdate = adminReviewVisibilitySchema.safeParse({
    params: { reviewId: 'review-id' },
    body: { isVisible: 'false' },
  });

  assert.equal(validQuery.success, true);
  assert.equal(validQuery.data.query.isVisible, false);
  assert.equal(validQuery.data.query.page, 2);
  assert.equal(validUpdate.success, true);
  assert.equal(invalidQuery.success, false);
  assert.equal(invalidUpdate.success, false);
});

test('admin access guard rejects non-admin roles', () => {
  let error;
  requireRole('ADMIN')(
    { auth: { role: 'STUDENT' } },
    {},
    (value) => {
      error = value;
    },
  );
  assert.equal(error.statusCode, 403);
});
