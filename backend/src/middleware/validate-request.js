import { AppError } from '../utils/app-error.js';

export function validateRequest(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError('Request validation failed.', 400, details));
    }

    res.locals.validated = result.data;
    return next();
  };
}
