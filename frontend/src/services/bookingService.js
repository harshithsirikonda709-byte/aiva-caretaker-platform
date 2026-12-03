import { caretakerService } from './caretakerService';
import { studentService } from './studentService';

export const BOOKING_STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'cancelled',
  'completed',
];

export function normalizeBooking(booking) {
  return {
    ...booking,
    status: booking.status.toLowerCase(),
    caretakerName: booking.caretaker?.name ?? '',
    studentName: booking.student?.name ?? '',
    estimatedTotal: Number(booking.estimatedTotalPrice),
    monthlyPrice: Number(booking.monthlyPrice),
  };
}

export function getBookingStatusLabel(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getBookingStatusVariant(status) {
  const variants = {
    pending: 'warning',
    accepted: 'info',
    rejected: 'danger',
    cancelled: 'neutral',
    completed: 'success',
  };
  return variants[status] || 'neutral';
}

export function formatBookingDate(dateValue) {
  if (!dateValue) return '';
  const [year, month, day] = dateValue.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return dateValue;
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export async function getStudentBookings(params) {
  const result = await studentService.getBookings(params);
  return { ...result, bookings: result.bookings.map(normalizeBooking) };
}

export async function getCaretakerBookings(params) {
  const result = await caretakerService.getBookings(params);
  return { ...result, bookings: result.bookings.map(normalizeBooking) };
}

export async function createBookingRequest(details) {
  const result = await studentService.createBooking({
    caretakerId: details.caretakerId,
    packageId: details.packageId,
    durationMonths: details.durationMonths,
    startDate: details.startDate,
    ...(details.preferredDay && { preferredDay: details.preferredDay }),
    ...(details.preferredSlot && { preferredSlot: details.preferredSlot }),
  });
  return normalizeBooking(result.booking);
}

export async function updateBookingRequestStatus(id, nextStatus) {
  const status = nextStatus.toUpperCase();
  let result;
  if (status === 'ACCEPTED') {
    result = await caretakerService.acceptBooking(id);
  } else if (status === 'REJECTED') {
    result = await caretakerService.rejectBooking(id);
  } else if (status === 'CANCELLED') {
    result = await studentService.cancelBooking(id);
  } else if (status === 'COMPLETED') {
    result = await caretakerService.completeBooking(id);
  } else {
    throw new Error(`Unsupported booking status: ${nextStatus}`);
  }
  return normalizeBooking(result.booking);
}
