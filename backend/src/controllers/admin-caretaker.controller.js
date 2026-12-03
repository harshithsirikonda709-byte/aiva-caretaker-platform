import {
  getCaretakerProfileById,
  listCaretakersForReview,
  updateCaretakerDocumentStatus,
  updateCaretakerVerification,
} from '../services/caretaker.service.js';

export async function listCaretakers(req, res) {
  const result = await listCaretakersForReview(
    res.locals.validated.query,
  );
  return res.status(200).json(result);
}

export async function getCaretakerForReview(req, res) {
  const profile = await getCaretakerProfileById(
    req.params.caretakerProfileId,
  );
  return res.status(200).json({ profile });
}

export async function updateCaretakerVerificationStatus(req, res) {
  const profile = await updateCaretakerVerification(
    req.params.caretakerProfileId,
    res.locals.validated.body.status,
  );
  return res.status(200).json({ profile });
}

export async function updateDocumentStatus(req, res) {
  const document = await updateCaretakerDocumentStatus(
    req.params.documentId,
    res.locals.validated.body.status,
  );
  return res.status(200).json({ document });
}
