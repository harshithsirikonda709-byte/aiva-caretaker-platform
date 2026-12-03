import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/app-error.js';
import { comparePassword, hashPassword } from '../utils/password.js';

const authenticatedUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  tokenVersion: true,
  createdAt: true,
};

const loginUserSelect = {
  ...authenticatedUserSelect,
  passwordHash: true,
};

function withoutTokenVersion(user) {
  const { tokenVersion, ...safeUser } = user;
  return { user: safeUser, tokenVersion };
}

export async function registerStudentAccount(input) {
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'STUDENT',
      studentProfile: {
        create: {
          phone: input.phone,
          college: input.college,
          university: input.university ?? input.college,
          city: input.city,
          course: input.course,
          yearOfStudy: input.yearOfStudy,
        },
      },
    },
    select: authenticatedUserSelect,
  });
  return withoutTokenVersion(user);
}

export async function registerCaretakerAccount(input) {
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'CARETAKER',
      caretakerProfile: {
        create: {
          city: input.city,
          phone: input.phone,
          headline: input.headline,
          bio: input.bio,
          experienceYears: input.experienceYears,
        },
      },
    },
    select: authenticatedUserSelect,
  });
  return withoutTokenVersion(user);
}

export async function loginAccount(email, password) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: loginUserSelect,
  });

  if (!user || !(await comparePassword(password, user.passwordHash))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('This account is suspended.', 403);
  }

  const { passwordHash, ...safeUser } = user;
  return withoutTokenVersion(safeUser);
}

export async function logoutAccount(userId) {
  await prisma.user.update({
    where: { id: userId },
    data: { tokenVersion: { increment: 1 } },
    select: { id: true },
  });
}
