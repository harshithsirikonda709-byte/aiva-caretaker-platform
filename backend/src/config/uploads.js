import path from 'node:path';
import { fileURLToPath } from 'node:url';

const uploadsDirectory = fileURLToPath(new URL('../../uploads/', import.meta.url));

export const caretakerPhotoDirectory = path.join(
  uploadsDirectory,
  'caretaker-photos',
);
export const caretakerDocumentDirectory = path.join(
  uploadsDirectory,
  'private',
  'caretaker-documents',
);
