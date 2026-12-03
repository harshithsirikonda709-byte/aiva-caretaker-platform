import { Router } from 'express';
import {
  getDashboardStats,
  getStudent,
  listBookings,
  listComplaints,
  listReviews,
  listStudents,
  updateBookingStatus,
  updateComplaint,
  updateReviewVisibility,
  updateUserStatus,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireRole } from '../middleware/require-role.js';
import { validateRequest } from '../middleware/validate-request.js';
import {
  adminBookingListQuerySchema,
  adminBookingStatusSchema,
  adminComplaintListQuerySchema,
  adminComplaintUpdateSchema,
  adminReviewListQuerySchema,
  adminReviewVisibilitySchema,
  adminStudentListQuerySchema,
  adminStudentParamsSchema,
  adminUserStatusSchema,
} from '../validators/admin.validators.js';

export const adminRouter = Router();

adminRouter.use(authenticate, requireRole('ADMIN'));
adminRouter.get('/dashboard', getDashboardStats);
adminRouter.get(
  '/students',
  validateRequest(adminStudentListQuerySchema),
  listStudents,
);
adminRouter.get(
  '/students/:userId',
  validateRequest(adminStudentParamsSchema),
  getStudent,
);
adminRouter.patch(
  '/users/:userId/status',
  validateRequest(adminUserStatusSchema),
  updateUserStatus,
);
adminRouter.get(
  '/bookings',
  validateRequest(adminBookingListQuerySchema),
  listBookings,
);
adminRouter.patch(
  '/bookings/:bookingId/status',
  validateRequest(adminBookingStatusSchema),
  updateBookingStatus,
);
adminRouter.get(
  '/reviews',
  validateRequest(adminReviewListQuerySchema),
  listReviews,
);
adminRouter.patch(
  '/reviews/:reviewId/visibility',
  validateRequest(adminReviewVisibilitySchema),
  updateReviewVisibility,
);
adminRouter.get(
  '/complaints',
  validateRequest(adminComplaintListQuerySchema),
  listComplaints,
);
adminRouter.patch(
  '/complaints/:complaintId',
  validateRequest(adminComplaintUpdateSchema),
  updateComplaint,
);
