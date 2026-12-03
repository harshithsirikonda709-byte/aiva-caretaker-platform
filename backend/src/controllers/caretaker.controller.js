import {
  createCaretakerAvailability,
  createCaretakerAvailabilityDate,
  createCaretakerProfile,
  deleteCaretakerAvailability,
  deleteCaretakerAvailabilityDate,
  deleteCaretakerPhoto,
  deleteCaretakerProfile,
  getCaretakerAvailability,
  getCaretakerAvailabilityDates,
  getCaretakerDocumentFile,
  getCaretakerProfile,
  updateCaretakerAvailability,
  updateCaretakerAvailabilityDate,
  updateCaretakerProfile,
  updateCaretakerPhoto,
  uploadCaretakerDocument,
} from '../services/caretaker.service.js';
import { AppError } from '../utils/app-error.js';

function requireFile(req) {
  if (!req.file) {
    throw new AppError('A file is required.', 400);
  }
  return req.file;
}

export async function createProfile(req, res) {
  const profile = await createCaretakerProfile(
    req.auth.sub,
    res.locals.validated.body,
  );
  return res.status(201).json({ profile });
}

export async function getProfile(req, res) {
  const profile = await getCaretakerProfile(req.auth.sub);
  return res.status(200).json({ profile });
}

export async function updateProfile(req, res) {
  const profile = await updateCaretakerProfile(
    req.auth.sub,
    res.locals.validated.body,
  );
  return res.status(200).json({ profile });
}

export async function deleteProfile(req, res) {
  await deleteCaretakerProfile(req.auth.sub);
  return res.status(204).end();
}

export async function uploadPhoto(req, res) {
  const profile = await updateCaretakerPhoto(req.auth.sub, requireFile(req));
  return res.status(200).json({ profile });
}

export async function deletePhoto(req, res) {
  const profile = await deleteCaretakerPhoto(req.auth.sub);
  return res.status(200).json({ profile });
}

export async function uploadDocument(req, res) {
  const document = await uploadCaretakerDocument(
    req.auth.sub,
    res.locals.validated.body.type,
    requireFile(req),
  );
  return res.status(201).json({ document });
}

export async function downloadDocument(req, res, next) {
  const file = await getCaretakerDocumentFile(
    req.params.documentId,
    req.auth.sub,
    req.auth.role,
  );
  res.type(file.mimeType);
  return res.download(file.path, file.fileName, (error) => {
    if (error && !res.headersSent) {
      next(error);
    }
  });
}

export async function getAvailability(req, res) {
  const availability = await getCaretakerAvailability(req.auth.sub);
  return res.status(200).json({ availability });
}

export async function createAvailability(req, res) {
  const availability = await createCaretakerAvailability(
    req.auth.sub,
    res.locals.validated.body,
  );
  return res.status(201).json({ availability });
}

export async function updateAvailability(req, res) {
  const availability = await updateCaretakerAvailability(
    req.auth.sub,
    req.params.availabilityId,
    res.locals.validated.body,
  );
  return res.status(200).json({ availability });
}

export async function deleteAvailability(req, res) {
  await deleteCaretakerAvailability(req.auth.sub, req.params.availabilityId);
  return res.status(204).end();
}

export async function getAvailabilityDates(req, res) {
  const availabilityDates = await getCaretakerAvailabilityDates(req.auth.sub);
  return res.status(200).json({ availabilityDates });
}

export async function createAvailabilityDate(req, res) {
  const availabilityDate = await createCaretakerAvailabilityDate(
    req.auth.sub,
    res.locals.validated.body,
  );
  return res.status(201).json({ availabilityDate });
}

export async function updateAvailabilityDate(req, res) {
  const availabilityDate = await updateCaretakerAvailabilityDate(
    req.auth.sub,
    req.params.availabilityDateId,
    res.locals.validated.body,
  );
  return res.status(200).json({ availabilityDate });
}

export async function deleteAvailabilityDate(req, res) {
  await deleteCaretakerAvailabilityDate(
    req.auth.sub,
    req.params.availabilityDateId,
  );
  return res.status(204).end();
}
