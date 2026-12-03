import { createStudentReview } from '../services/review.service.js';

export async function createReview(req, res) {
  const review = await createStudentReview(
    req.auth.sub,
    req.params.bookingId,
    res.locals.validated.body,
  );
  return res.status(201).json({ review });
}
