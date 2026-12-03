import { Router } from 'express';
import {
  getDashboard,
  getProfile,
  updateProfile,
} from '../controllers/student.controller.js';
import {
  cancelBooking,
  createBooking,
  listStudentBookings,
} from '../controllers/booking.controller.js';
import { createReview } from '../controllers/review.controller.js';
import { createComplaint } from '../controllers/complaint.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireRole } from '../middleware/require-role.js';
import { validateRequest } from '../middleware/validate-request.js';
import {
  bookingCreateSchema,
  bookingIdParamsSchema,
  bookingListQuerySchema,
} from '../validators/booking.validators.js';
import {
  studentProfileUpdateSchema,
  studentReviewCreateSchema,
  studentComplaintCreateSchema,
} from '../validators/student.validators.js';

export const studentRouter = Router();

studentRouter.use(authenticate, requireRole('STUDENT'));
studentRouter.get('/profile', getProfile);
studentRouter.put(
  '/profile',
  validateRequest(studentProfileUpdateSchema),
  updateProfile,
);
studentRouter.get('/dashboard', getDashboard);
studentRouter.get(
  '/bookings',
  validateRequest(bookingListQuerySchema),
  listStudentBookings,
);
studentRouter.post(
  '/bookings',
  validateRequest(bookingCreateSchema),
  createBooking,
);
studentRouter.patch(
  '/bookings/:bookingId/cancel',
  validateRequest(bookingIdParamsSchema),
  cancelBooking,
);
studentRouter.post(
  '/bookings/:bookingId/review',
  validateRequest(studentReviewCreateSchema),
  createReview,
);
studentRouter.post(
  '/complaints',
  validateRequest(studentComplaintCreateSchema),
  createComplaint,
);
