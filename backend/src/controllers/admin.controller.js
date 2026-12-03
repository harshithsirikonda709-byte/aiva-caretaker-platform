import {
  getAdminDashboardStats,
  getAdminStudent,
  listAdminBookings,
  listAdminReviews,
  listAdminStudents,
  updateAdminBookingStatus,
  updateAdminReviewVisibility,
  updateAdminUserStatus,
} from '../services/admin.service.js';
import {
  listAdminComplaints,
  updateAdminComplaint,
} from '../services/complaint.service.js';

export async function getDashboardStats(req, res) {
  const stats = await getAdminDashboardStats();
  return res.status(200).json({ stats });
}

export async function listStudents(req, res) {
  const result = await listAdminStudents(res.locals.validated.query);
  return res.status(200).json(result);
}

export async function getStudent(req, res) {
  const student = await getAdminStudent(req.params.userId);
  return res.status(200).json({ student });
}

export async function updateUserStatus(req, res) {
  const user = await updateAdminUserStatus(
    req.params.userId,
    res.locals.validated.body.isActive,
  );
  return res.status(200).json({ user });
}

export async function listBookings(req, res) {
  const result = await listAdminBookings(res.locals.validated.query);
  return res.status(200).json(result);
}

export async function updateBookingStatus(req, res) {
  const booking = await updateAdminBookingStatus(
    req.params.bookingId,
    res.locals.validated.body.status,
  );
  return res.status(200).json({ booking });
}

export async function listReviews(req, res) {
  const result = await listAdminReviews(res.locals.validated.query);
  return res.status(200).json(result);
}

export async function updateReviewVisibility(req, res) {
  const review = await updateAdminReviewVisibility(
    req.params.reviewId,
    res.locals.validated.body.isVisible,
  );
  return res.status(200).json({ review });
}

export async function listComplaints(req, res) {
  const result = await listAdminComplaints(res.locals.validated.query);
  return res.status(200).json(result);
}

export async function updateComplaint(req, res) {
  const complaint = await updateAdminComplaint(
    req.params.complaintId,
    res.locals.validated.body,
  );
  return res.status(200).json({ complaint });
}
