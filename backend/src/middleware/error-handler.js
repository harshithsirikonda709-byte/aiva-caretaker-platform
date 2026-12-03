import { Prisma } from '@prisma/client';
import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/app-error.js';

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error instanceof AppError ? error.statusCode : 500;
  let message = error instanceof AppError ? error.message : 'Internal server error.';
  let details = error instanceof AppError ? error.details : undefined;

  if (error instanceof ZodError) {
    statusCode = 400;
    message = 'Request validation failed.';
    details = error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      statusCode = 409;
      message = 'A record with this value already exists.';
    } else if (error.code === 'P2025') {
      statusCode = 404;
      message = 'The requested record was not found.';
    } else if (error.code === 'P2003') {
      statusCode = 400;
      message = 'The request references a record that does not exist.';
    }
  } else if (error instanceof Prisma.PrismaClientInitializationError) {
    statusCode = 503;
    message = 'Database connection is unavailable.';
  } else if (error instanceof multer.MulterError) {
    statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the allowed size.'
        : 'Invalid multipart upload.';
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({
    error: {
      message,
      ...(details && { details }),
      ...(env.NODE_ENV !== 'production' &&
        statusCode >= 500 && { debugMessage: error.message }),
    },
  });
}
