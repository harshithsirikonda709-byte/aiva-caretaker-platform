import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { notFound } from './middleware/not-found.js';
import { apiRouter } from './routes/index.js';
import { caretakerPhotoDirectory } from './config/uploads.js';

export const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json({ limit: '1mb' }));
app.use(
  '/uploads/caretaker-photos',
  express.static(caretakerPhotoDirectory, {
    dotfiles: 'deny',
    index: false,
    maxAge: '1h',
  }),
);
app.use('/api', apiRouter);
app.use(notFound);
app.use(errorHandler);
