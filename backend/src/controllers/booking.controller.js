import {
  acceptCaretakerBooking,
  cancelStudentBooking,
  completeCaretakerBooking,
  createStudentBooking,
  getCaretakerBookings,
  getStudentBookings,
  rejectCaretakerBooking,
} from '../services/booking.service.js';

export async function createBooking(req, res) {
  const booking = await createStudentBooking(
    req.auth.sub,
    res.locals.validated.body,
  );
  return res.status(201).json({ booking });
}

export async function listStudentBookings(req, res) {
  const result = await getStudentBookings(
    req.auth.sub,
    res.locals.validated.query,
  );
  return res.status(200).json(result);
}

export async function cancelBooking(req, res) {
  const booking = await cancelStudentBooking(
    req.auth.sub,
    req.params.bookingId,
  );
  return res.status(200).json({ booking });
}

export async function listCaretakerBookings(req, res) {
  const result = await getCaretakerBookings(
    req.auth.sub,
    res.locals.validated.query,
  );
  return res.status(200).json(result);
}

export async function acceptBooking(req, res) {
  const booking = await acceptCaretakerBooking(
    req.auth.sub,
    req.params.bookingId,
  );
  return res.status(200).json({ booking });
}

export async function rejectBooking(req, res) {
  const booking = await rejectCaretakerBooking(
    req.auth.sub,
    req.params.bookingId,
  );
  return res.status(200).json({ booking });
}

export async function completeBooking(req, res) {
  const booking = await completeCaretakerBooking(
    req.auth.sub,
    req.params.bookingId,
  );
  return res.status(200).json({ booking });
}
