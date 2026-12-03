import { Router } from 'express';
import {
  getCaretakerForReview,
  listCaretakers,
  updateCaretakerVerificationStatus,
  updateDocumentStatus,
} from '../controllers/admin-caretaker.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireRole } from '../middleware/require-role.js';
import { validateRequest } from '../middleware/validate-request.js';
import {
  caretakerProfileIdParamsSchema,
  caretakerReviewListQuerySchema,
  caretakerVerificationUpdateSchema,
  documentStatusUpdateSchema,
} from '../validators/caretaker.validators.js';

export const adminCaretakerRouter = Router();

adminCaretakerRouter.use(authenticate, requireRole('ADMIN'));
adminCaretakerRouter.get(
  '/',
  validateRequest(caretakerReviewListQuerySchema),
  listCaretakers,
);
adminCaretakerRouter.get(
  '/:caretakerProfileId',
  validateRequest(caretakerProfileIdParamsSchema),
  getCaretakerForReview,
);
adminCaretakerRouter.patch(
  '/:caretakerProfileId/verification',
  validateRequest(caretakerVerificationUpdateSchema),
  updateCaretakerVerificationStatus,
);
adminCaretakerRouter.patch(
  '/documents/:documentId/status',
  validateRequest(documentStatusUpdateSchema),
  updateDocumentStatus,
);
