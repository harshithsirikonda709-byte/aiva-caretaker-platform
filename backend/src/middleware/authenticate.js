import { AppError } from '../utils/app-error.js';
import { prisma } from '../config/prisma.js';
import { verifyAccessToken } from '../utils/jwt.js';

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  tokenVersion: true,
  createdAt: true,
};

export async function authenticate(req, res, next) {
  const authorization = req.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return next(new AppError('Authentication is required.', 401));
  }

  let claims;
  try {
    claims = verifyAccessToken(authorization.slice(7));
  } catch {
    return next(new AppError('Invalid or expired access token.', 401));
  }

  if (
    !claims ||
    typeof claims !== 'object' ||
    typeof claims.sub !== 'string' ||
    !Number.isInteger(claims.tokenVersion)
  ) {
    return next(new AppError('Invalid or expired access token.', 401));
  }

  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: userSelect,
  });

  if (!user || !user.isActive) {
    return next(new AppError('Account is unavailable.', 401));
  }

  if (
    user.tokenVersion !== claims.tokenVersion ||
    user.role !== claims.role
  ) {
    return next(new AppError('Invalid or expired access token.', 401));
  }

  req.auth = {
    sub: user.id,
    role: user.role,
    tokenVersion: user.tokenVersion,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  };
  return next();
}
