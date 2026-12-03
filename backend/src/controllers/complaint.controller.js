import { createStudentComplaint } from '../services/complaint.service.js';

export async function createComplaint(req, res) {
  const complaint = await createStudentComplaint(
    req.auth.sub,
    res.locals.validated.body,
  );
  return res.status(201).json({ complaint });
}
