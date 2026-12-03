import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileTypeFromBuffer } from 'file-type';
import {
  caretakerDocumentDirectory,
  caretakerPhotoDirectory,
} from '../config/uploads.js';
import { AppError } from './app-error.js';

const storageKeyPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|jpeg|png|webp|pdf)$/i;

const allowedTypes = {
  photo: new Set(['image/jpeg', 'image/png', 'image/webp']),
  document: new Set([
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
  ]),
};

function directoryFor(kind) {
  return kind === 'photo'
    ? caretakerPhotoDirectory
    : caretakerDocumentDirectory;
}

export async function storeUploadedFile(file, kind) {
  if (!file?.buffer) {
    throw new AppError('A file is required.', 400);
  }

  const detectedType = await fileTypeFromBuffer(file.buffer);
  if (!detectedType || !allowedTypes[kind]?.has(detectedType.mime)) {
    throw new AppError('Unsupported or invalid file type.', 400);
  }

  const storageKey = `${randomUUID()}.${detectedType.ext}`;
  const directory = directoryFor(kind);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, storageKey), file.buffer, {
    flag: 'wx',
    mode: 0o600,
  });

  return { storageKey, mimeType: detectedType.mime };
}

export function resolveStoredFilePath(kind, storageKey) {
  if (!storageKeyPattern.test(storageKey)) {
    throw new AppError('Stored file reference is invalid.', 500);
  }
  return path.join(directoryFor(kind), storageKey);
}

export async function removeStoredFile(kind, storageKey) {
  await rm(resolveStoredFilePath(kind, storageKey), { force: true });
}

export function sanitizeOriginalFileName(fileName) {
  return path
    .basename(fileName)
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .slice(0, 255);
}
