import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { adminCaretakerRouter } from './admin-caretaker.routes.js';
import { adminRouter } from './admin.routes.js';
import { caretakerRouter } from './caretaker.routes.js';
import { healthRouter } from './health.routes.js';
import { studentRouter } from './student.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/students', studentRouter);
apiRouter.use('/caretakers', caretakerRouter);
apiRouter.use('/admin/caretakers', adminCaretakerRouter);
apiRouter.use('/admin', adminRouter);
