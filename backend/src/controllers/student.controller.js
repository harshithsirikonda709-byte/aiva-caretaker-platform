import {
  getStudentDashboard,
  getStudentProfile,
  updateStudentProfile,
} from '../services/student.service.js';

export async function getProfile(req, res) {
  const profile = await getStudentProfile(req.auth.sub);
  return res.status(200).json({ profile });
}

export async function updateProfile(req, res) {
  const profile = await updateStudentProfile(
    req.auth.sub,
    res.locals.validated.body,
  );
  return res.status(200).json({ profile });
}

export async function getDashboard(req, res) {
  const dashboard = await getStudentDashboard(req.auth.sub);
  return res.status(200).json({ dashboard });
}
