import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/app-error.js';

const profileSelect = {
  id: true,
  phone: true,
  college: true,
  university: true,
  city: true,
  country: true,
  language: true,
  budget: true,
  preferences: true,
  emergencyContactName: true,
  emergencyContactPhone: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

function serializeProfile(profile) {
  const {
    college,
    university,
    budget,
    emergencyContactName,
    emergencyContactPhone,
    user,
    _count,
    bookings,
    ...profileFields
  } = profile;

  return {
    ...profileFields,
    name: user.name,
    email: user.email,
    university: university ?? college,
    budget: budget?.toString() ?? null,
    preferences: profile.preferences,
    emergencyContact:
      emergencyContactName || emergencyContactPhone
        ? { name: emergencyContactName, phone: emergencyContactPhone }
        : null,
  };
}

function toProfileUpdateData(input) {
  const {
    name,
    emergencyContact,
    preferences,
    ...profileFields
  } = input;
  const data = { ...profileFields };

  if (Object.hasOwn(input, 'preferences')) {
    data.preferences = preferences === null ? Prisma.JsonNull : preferences;
  }

  if (Object.hasOwn(input, 'emergencyContact')) {
    if (emergencyContact === null) {
      data.emergencyContactName = null;
      data.emergencyContactPhone = null;
    } else {
      if (Object.hasOwn(emergencyContact, 'name')) {
        data.emergencyContactName = emergencyContact.name;
      }
      if (Object.hasOwn(emergencyContact, 'phone')) {
        data.emergencyContactPhone = emergencyContact.phone;
      }
    }
  }

  return { name, data };
}

async function findProfileOrThrow(client, userId, select = profileSelect) {
  const profile = await client.studentProfile.findUnique({
    where: { userId },
    select,
  });

  if (!profile) {
    throw new AppError('Student profile not found.', 404);
  }

  return profile;
}

export async function getStudentProfile(userId) {
  const profile = await findProfileOrThrow(prisma, userId);
  return serializeProfile(profile);
}

export async function updateStudentProfile(userId, input) {
  return prisma.$transaction(async (transaction) => {
    await findProfileOrThrow(transaction, userId, { id: true });

    const { name, data } = toProfileUpdateData(input);
    if (Object.keys(data).length > 0) {
      await transaction.studentProfile.update({
        where: { userId },
        data,
      });
    }
    if (name !== undefined) {
      await transaction.user.update({
        where: { id: userId },
        data: { name },
      });
    }

    const profile = await findProfileOrThrow(transaction, userId);
    return serializeProfile(profile);
  });
}

export async function getStudentDashboard(userId) {
  const profile = await findProfileOrThrow(prisma, userId, {
    ...profileSelect,
    _count: { select: { bookings: true } },
    bookings: {
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        packageName: true,
        startDate: true,
        endDate: true,
        monthlyPrice: true,
        estimatedTotalPrice: true,
        status: true,
        createdAt: true,
        caretaker: {
          select: {
            city: true,
            user: { select: { name: true } },
          },
        },
      },
    },
  });

  const bookingGroups = await prisma.booking.groupBy({
    by: ['status'],
    where: { studentProfileId: profile.id },
    _count: { _all: true },
  });
  const countsByStatus = Object.fromEntries(
    bookingGroups.map(({ status, _count }) => [status, _count._all]),
  );
  const statuses = ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED'];

  return {
    profile: serializeProfile(profile),
    bookingSummary: {
      total: profile._count.bookings,
      ...Object.fromEntries(
        statuses.map((status) => [
          status.toLowerCase(),
          countsByStatus[status] ?? 0,
        ]),
      ),
    },
    recentBookings: profile.bookings.map((booking) => ({
      ...booking,
      monthlyPrice: booking.monthlyPrice.toString(),
      estimatedTotalPrice: booking.estimatedTotalPrice.toString(),
      caretaker: {
        name: booking.caretaker.user.name,
        city: booking.caretaker.city,
      },
    })),
  };
}
