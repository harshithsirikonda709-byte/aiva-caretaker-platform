import { prisma } from '../config/prisma.js';
import { hashPassword } from '../utils/password.js';

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set ADMIN_EMAIL to a valid email address in backend/.env.');
  }
  if (!password || password.length < 8) {
    throw new Error('Set ADMIN_PASSWORD to a password of at least 8 characters in backend/.env.');
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });
  if (existingUser) {
    if (existingUser.role !== 'ADMIN') {
      throw new Error('That email already belongs to a non-admin account; no changes were made.');
    }
    console.info('An admin account already exists; no changes were made.');
    return;
  }

  await prisma.user.create({
    data: {
      name: 'CareCircle Admin',
      email,
      passwordHash: await hashPassword(password),
      role: 'ADMIN',
    },
    select: { id: true },
  });
  console.info('Admin account created. The password was not displayed.');
}

try {
  await createAdmin();
} catch (error) {
  console.error(`Admin provisioning failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
