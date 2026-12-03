import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/app-error.js';
import {
  calculateBookingEndDate,
  calculateEstimatedTotal,
  dateOnly,
} from '../utils/booking-calculations.js';
import { getCaretakerPackageId } from '../utils/caretaker-package.js';
import { lockCaretakerBookings } from '../utils/caretaker-booking-lock.js';

const bookingSelect = {
  id: true,
  packageName: true,
  durationMonths: true,
  startDate: true,
  endDate: true,
  preferredDay: true,
  preferredSlot: true,
  monthlyPrice: true,
  estimatedTotalPrice: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  student: {
    select: {
      id: true,
      user: { select: { name: true } },
    },
  },
  caretaker: {
    select: {
      id: true,
      city: true,
      user: { select: { name: true } },
    },
  },
};

function serializeBooking(booking) {
  return {
    id: booking.id,
    packageName: booking.packageName,
    durationMonths: booking.durationMonths,
    startDate: dateOnly(booking.startDate),
    endDate: dateOnly(booking.endDate),
    preferredDay: booking.preferredDay,
    preferredSlot: booking.preferredSlot,
    monthlyPrice: booking.monthlyPrice.toNumber(),
    estimatedTotalPrice: booking.estimatedTotalPrice.toNumber(),
    status: booking.status,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
    student: {
      id: booking.student.id,
      name: booking.student.user.name,
    },
    caretaker: {
      id: booking.caretaker.id,
      name: booking.caretaker.user.name,
      city: booking.caretaker.city,
    },
  };
}

async function findStudentProfileOrThrow(client, userId) {
  const profile = await client.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    throw new AppError('Student profile not found.', 404);
  }
  return profile;
}

async function findCaretakerProfileOrThrow(client, userId) {
  const profile = await client.caretakerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    throw new AppError('Caretaker profile not found.', 404);
  }
  return profile;
}

async function getBookingPage(client, where, { page, pageSize }) {
  const [total, records] = await Promise.all([
    client.booking.count({ where }),
    client.booking.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: bookingSelect,
    }),
  ]);
  return {
    bookings: records.map(serializeBooking),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

async function getOwnedBookingOrThrow(client, where) {
  const booking = await client.booking.findFirst({
    where,
    select: bookingSelect,
  });
  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }
  return booking;
}

export async function createStudentBooking(userId, input) {
  const startDate = new Date(`${input.startDate}T00:00:00.000Z`);
  if (input.startDate < dateOnly(new Date())) {
    throw new AppError('Start date cannot be in the past.', 400);
  }
  const endDate = calculateBookingEndDate(
    input.startDate,
    input.durationMonths,
  );

  const booking = await prisma.$transaction(async (transaction) => {
    const student = await findStudentProfileOrThrow(transaction, userId);
    const caretaker = await transaction.caretakerProfile.findFirst({
      where: {
        id: input.caretakerId,
        verificationStatus: 'VERIFIED',
        user: { is: { isActive: true } },
      },
      select: { id: true, monthlyPrices: true },
    });
    if (!caretaker || !Array.isArray(caretaker.monthlyPrices)) {
      throw new AppError('Caretaker or package is no longer available.', 404);
    }

    const packageIndex = caretaker.monthlyPrices.findIndex(
      (_, index) =>
        getCaretakerPackageId(caretaker.id, index) === input.packageId,
    );
    const selectedPackage = caretaker.monthlyPrices[packageIndex];
    if (
      !selectedPackage ||
      typeof selectedPackage.name !== 'string' ||
      typeof selectedPackage.monthlyPrice !== 'number' ||
      !Number.isFinite(selectedPackage.monthlyPrice)
    ) {
      throw new AppError('Caretaker or package is no longer available.', 404);
    }

    return transaction.booking.create({
      data: {
        studentProfileId: student.id,
        caretakerProfileId: caretaker.id,
        packageName: selectedPackage.name,
        durationMonths: input.durationMonths,
        startDate,
        endDate,
        preferredDay: input.preferredDay,
        preferredSlot: input.preferredSlot,
        monthlyPrice: selectedPackage.monthlyPrice,
        estimatedTotalPrice: calculateEstimatedTotal(
          selectedPackage.monthlyPrice,
          input.durationMonths,
        ),
        status: 'PENDING',
      },
      select: bookingSelect,
    });
  });

  return serializeBooking(booking);
}

export async function getStudentBookings(userId, query) {
  const student = await findStudentProfileOrThrow(prisma, userId);
  return getBookingPage(
    prisma,
    {
      studentProfileId: student.id,
      ...(query.status && { status: query.status }),
    },
    query,
  );
}

export async function getCaretakerBookings(userId, query) {
  const caretaker = await findCaretakerProfileOrThrow(prisma, userId);
  return getBookingPage(
    prisma,
    {
      caretakerProfileId: caretaker.id,
      ...(query.status && { status: query.status }),
    },
    query,
  );
}

export async function cancelStudentBooking(userId, bookingId) {
  const student = await findStudentProfileOrThrow(prisma, userId);
  const booking = await getOwnedBookingOrThrow(prisma, {
    id: bookingId,
    studentProfileId: student.id,
  });
  if (!['PENDING', 'ACCEPTED'].includes(booking.status)) {
    throw new AppError('Only pending or accepted bookings can be cancelled.', 409);
  }

  const updated = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      studentProfileId: student.id,
      status: { in: ['PENDING', 'ACCEPTED'] },
    },
    data: { status: 'CANCELLED' },
  });
  if (updated.count === 0) {
    throw new AppError('Booking status changed; refresh and try again.', 409);
  }

  return serializeBooking(
    await getOwnedBookingOrThrow(prisma, {
      id: bookingId,
      studentProfileId: student.id,
    }),
  );
}

export async function acceptCaretakerBooking(userId, bookingId) {
  const caretaker = await findCaretakerProfileOrThrow(prisma, userId);
  return prisma.$transaction(async (transaction) => {
    const booking = await getOwnedBookingOrThrow(transaction, {
      id: bookingId,
      caretakerProfileId: caretaker.id,
    });
    if (booking.status !== 'PENDING') {
      throw new AppError('Only pending bookings can be accepted.', 409);
    }

    await lockCaretakerBookings(transaction, caretaker.id);

    const currentBooking = await getOwnedBookingOrThrow(transaction, {
      id: bookingId,
      caretakerProfileId: caretaker.id,
    });
    if (currentBooking.status !== 'PENDING') {
      throw new AppError('Booking status changed; refresh and try again.', 409);
    }

    const availabilityDate = await transaction.availabilityDate.findFirst({
      where: {
        caretakerProfileId: caretaker.id,
        startDate: { lte: currentBooking.startDate },
        endDate: { gte: currentBooking.endDate },
      },
      select: { id: true },
    });
    if (!availabilityDate) {
      throw new AppError(
        'The booking period is not covered by your available dates.',
        409,
      );
    }

    const overlap = await transaction.booking.findFirst({
      where: {
        caretakerProfileId: caretaker.id,
        id: { not: bookingId },
        status: 'ACCEPTED',
        startDate: { lt: currentBooking.endDate },
        endDate: { gt: currentBooking.startDate },
      },
      select: { id: true },
    });
    if (overlap) {
      throw new AppError(
        'This request overlaps another accepted booking.',
        409,
      );
    }

    const updated = await transaction.booking.updateMany({
      where: {
        id: bookingId,
        caretakerProfileId: caretaker.id,
        status: 'PENDING',
      },
      data: { status: 'ACCEPTED' },
    });
    if (updated.count === 0) {
      throw new AppError('Booking status changed; refresh and try again.', 409);
    }

    return serializeBooking(
      await getOwnedBookingOrThrow(transaction, {
        id: bookingId,
        caretakerProfileId: caretaker.id,
      }),
    );
  });
}

export async function rejectCaretakerBooking(userId, bookingId) {
  const caretaker = await findCaretakerProfileOrThrow(prisma, userId);
  const booking = await getOwnedBookingOrThrow(prisma, {
    id: bookingId,
    caretakerProfileId: caretaker.id,
  });
  if (booking.status !== 'PENDING') {
    throw new AppError('Only pending bookings can be rejected.', 409);
  }

  const updated = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      caretakerProfileId: caretaker.id,
      status: 'PENDING',
    },
    data: { status: 'REJECTED' },
  });
  if (updated.count === 0) {
    throw new AppError('Booking status changed; refresh and try again.', 409);
  }

  return serializeBooking(
    await getOwnedBookingOrThrow(prisma, {
      id: bookingId,
      caretakerProfileId: caretaker.id,
    }),
  );
}

export async function completeCaretakerBooking(userId, bookingId) {
  const caretaker = await findCaretakerProfileOrThrow(prisma, userId);
  const booking = await getOwnedBookingOrThrow(prisma, {
    id: bookingId,
    caretakerProfileId: caretaker.id,
  });
  if (booking.status !== 'ACCEPTED') {
    throw new AppError('Only accepted bookings can be completed.', 409);
  }

  const today = dateOnly(new Date());
  if (dateOnly(booking.endDate) > today) {
    throw new AppError('A booking cannot be completed before its end date.', 409);
  }

  const updated = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      caretakerProfileId: caretaker.id,
      status: 'ACCEPTED',
      endDate: { lte: new Date(`${today}T00:00:00.000Z`) },
    },
    data: { status: 'COMPLETED' },
  });
  if (updated.count === 0) {
    throw new AppError('Booking status changed; refresh and try again.', 409);
  }

  return serializeBooking(
    await getOwnedBookingOrThrow(prisma, {
      id: bookingId,
      caretakerProfileId: caretaker.id,
    }),
  );
}
