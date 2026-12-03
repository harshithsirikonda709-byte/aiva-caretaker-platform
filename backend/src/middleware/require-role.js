import { AppError } from '../utils/app-error.js';

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return next(new AppError('You are not authorized to access this resource.', 403));
    }

    return next();
  };
}
