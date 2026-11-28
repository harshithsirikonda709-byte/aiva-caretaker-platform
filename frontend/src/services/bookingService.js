const BOOKINGS_STORAGE_KEY = 'carecircle_booking_requests';

const STATUS_TRANSITIONS = {
  pending: ['accepted', 'rejected'],
  accepted: ['confirmed'],
  rejected: [],
  confirmed: [],
};

export const BOOKING_STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'confirmed',
];

export function getBookingStatusLabel(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getBookingStatusVariant(status) {
  const variants = {
    pending: 'warning',
    accepted: 'info',
    rejected: 'danger',
    confirmed: 'success',
  };
  return variants[status] || 'neutral';
}

export function formatBookingDate(dateValue) {
  const [year, month, day] = dateValue.split('-').map(Number);
  if (!year || !month || !day) return dateValue;
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function readBookingRequests() {
  const stored = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
  if (!stored) return [];

  const bookings = JSON.parse(stored);
  if (!Array.isArray(bookings)) {
    throw new Error('Saved booking requests have an invalid format.');
  }
  return bookings;
}

export function createBookingRequest(details) {
  const booking = {
    ...details,
    id: `booking-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  const bookings = readBookingRequests();
  window.localStorage.setItem(
    BOOKINGS_STORAGE_KEY,
    JSON.stringify([booking, ...bookings]),
  );
  return booking;
}

export function updateBookingRequestStatus(id, nextStatus) {
  const bookings = readBookingRequests();
  const bookingIndex = bookings.findIndex((booking) => booking.id === id);
  if (bookingIndex < 0) {
    throw new Error('Booking request could not be found.');
  }

  const booking = bookings[bookingIndex];
  if (!STATUS_TRANSITIONS[booking.status]?.includes(nextStatus)) {
    throw new Error(
      `A booking cannot move from ${booking.status} to ${nextStatus}.`,
    );
  }

  const updatedBookings = bookings.map((item) =>
    item.id === id ? { ...item, status: nextStatus } : item,
  );
  window.localStorage.setItem(
    BOOKINGS_STORAGE_KEY,
    JSON.stringify(updatedBookings),
  );
  return updatedBookings;
}
