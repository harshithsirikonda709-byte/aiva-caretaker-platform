import {
  loginAccount,
  logoutAccount,
  registerCaretakerAccount,
  registerStudentAccount,
} from '../services/auth.service.js';
import { signAccessToken } from '../utils/jwt.js';

function sendAuthenticatedUser(res, account, statusCode = 200) {
  const { user, tokenVersion } = account;
  const accessToken = signAccessToken({
    sub: user.id,
    role: user.role,
    tokenVersion,
  });

  return res.status(statusCode).json({
    user,
    accessToken,
    tokenType: 'Bearer',
  });
}

export async function registerStudent(req, res) {
  const user = await registerStudentAccount(res.locals.validated.body);
  return sendAuthenticatedUser(res, user, 201);
}

export async function registerCaretaker(req, res) {
  const user = await registerCaretakerAccount(res.locals.validated.body);
  return sendAuthenticatedUser(res, user, 201);
}

export async function login(req, res) {
  const { email, password } = res.locals.validated.body;
  const user = await loginAccount(email, password);
  return sendAuthenticatedUser(res, user);
}

export async function getMe(req, res) {
  return res.status(200).json({ user: req.auth.user });
}

export async function logout(req, res) {
  await logoutAccount(req.auth.sub);
  return res.status(200).json({
    message: 'Logged out. This access token is no longer valid.',
  });
}
