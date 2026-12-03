import { Router } from 'express';
import {
  getMe,
  login,
  logout,
  registerCaretaker,
  registerStudent,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validate-request.js';
import {
  caretakerRegistrationSchema,
  loginSchema,
  studentRegistrationSchema,
} from '../validators/auth.validators.js';

export const authRouter = Router();

authRouter.post(
  '/register/student',
  validateRequest(studentRegistrationSchema),
  registerStudent,
);
authRouter.post(
  '/register/caretaker',
  validateRequest(caretakerRegistrationSchema),
  registerCaretaker,
);
authRouter.post('/login', validateRequest(loginSchema), login);
authRouter.post('/logout', authenticate, logout);
authRouter.get('/me', authenticate, getMe);
