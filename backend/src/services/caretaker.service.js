import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/app-error.js';
import {
  removeStoredFile,
  sanitizeOriginalFileName,
  storeUploadedFile,
  resolveStoredFilePath,
} from '../utils/upload-storage.js';
import { lockCaretakerBookings } from '../utils/caretaker-booking-lock.js';

const documentSelect = {
  id: true,
  type: true,
  originalFileName: true,
  mimeType: true,
  status: true,
  reviewedAt: true,
  createdAt: true,
};

const profileSelect = {
  id: true,
  photoKey: true,
  phone: true,
  headline: true,
  bio: true,
  city: true,
  country: true,
  neighborhood: true,
  experienceYears: true,
  languages: true,
  skills: true,
  qualifications: true,
  monthlyPrices: true,
  startingPrice: true,
  verificationStatus: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  documents: {
    orderBy: { createdAt: 'desc' },
    select: documentSelect,
  },
  availability: {
    orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }],
    select: {
      id: true,
      weekday: true,
      startTime: true,
      endTime: true,
      isActive: true,
    },
  },
  availabilityDates: {
    orderBy: [{ startDate: 'asc' }, { endDate: 'asc' }],
    select: {
      id: true,
      startDate: true,
      endDate: true,
    },
  },
};

function formatAvailability(availability) {
  return {
    id: availability.id,
    weekday: availability.weekday,
    startTime: availability.startTime.toISOString().slice(11, 16),
    endTime: availability.endTime.toISOString().slice(11, 16),
    isActive: availability.isActive,
  };
}

function formatAvailabilityDate(availabilityDate) {
  return {
    id: availabilityDate.id,
    startDate: availabilityDate.startDate.toISOString().slice(0, 10),
    endDate: availabilityDate.endDate.toISOString().slice(0, 10),
  };
}

function serializeDocument(document) {
  return {
    ...document,
    fileUrl: `/api/caretakers/documents/${document.id}/file`,
  };
}

function serializeProfile(profile) {
  return {
    id: profile.id,
    name: profile.user.name,
    email: profile.user.email,
    photoUrl: profile.photoKey
      ? `/uploads/caretaker-photos/${encodeURIComponent(profile.photoKey)}`
      : null,
    phone: profile.phone,
    headline: profile.headline,
    introduction: profile.bio,
    city: profile.city,
    country: profile.country,
    neighborhood: profile.neighborhood,
    experienceYears: profile.experienceYears,
    languages: profile.languages,
    skills: profile.skills,
    qualifications: profile.qualifications,
    monthlyPrices: profile.monthlyPrices,
    startingPrice: profile.startingPrice?.toString() ?? null,
    verificationStatus: profile.verificationStatus,
    documents: profile.documents.map(serializeDocument),
    availability: profile.availability.map(formatAvailability),
    availabilityDates: profile.availabilityDates.map(formatAvailabilityDate),
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

async function findProfileOrThrow(client, where, select = profileSelect) {
  const profile = await client.caretakerProfile.findUnique({ where, select });
  if (!profile) {
    throw new AppError('Caretaker profile not found.', 404);
  }
  return profile;
}

function profileInputToData(input) {
  const { introduction, monthlyPrices, ...fields } = input;
  const data = { ...fields };
  if (introduction !== undefined) {
    data.bio = introduction;
  }
  if (Object.hasOwn(input, 'monthlyPrices')) {
    data.monthlyPrices =
      monthlyPrices === null ? Prisma.JsonNull : monthlyPrices;
    data.startingPrice =
      monthlyPrices?.length > 0
        ? Math.min(...monthlyPrices.map(({ monthlyPrice }) => monthlyPrice))
        : null;
  }
  return data;
}

function timeAsDate(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(Date.UTC(1970, 0, 1, hours, minutes));
}

function assertValidTimeRange(startTime, endTime) {
  if (startTime >= endTime) {
    throw new AppError('End time must be later than start time.', 400);
  }
}

export async function createCaretakerProfile(userId, input) {
  const profile = await prisma.caretakerProfile.create({
    data: {
      userId,
      ...profileInputToData(input),
    },
    select: profileSelect,
  });
  return serializeProfile(profile);
}

export async function getCaretakerProfile(userId) {
  const profile = await findProfileOrThrow(prisma, { userId });
  return serializeProfile(profile);
}

export async function getCaretakerProfileById(caretakerProfileId) {
  const profile = await findProfileOrThrow(prisma, { id: caretakerProfileId });
  return serializeProfile(profile);
}

export async function listCaretakersForReview({
  status,
  search,
  isActive,
  limit,
  cursor,
}) {
  const filters = [];
  if (status) {
    filters.push({ verificationStatus: status });
  }
  if (isActive !== undefined) {
    filters.push({ user: { is: { isActive } } });
  }
  if (search) {
    filters.push({
      OR: [
        { city: { contains: search, mode: 'insensitive' } },
        { country: { contains: search, mode: 'insensitive' } },
        {
          user: {
            is: {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            },
          },
        },
      ],
    });
  }
  const caretakers = await prisma.caretakerProfile.findMany({
    where: filters.length > 0 ? { AND: filters } : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    select: {
      id: true,
      city: true,
      country: true,
      verificationStatus: true,
      createdAt: true,
      updatedAt: true,
      user: { select: { name: true, email: true, isActive: true } },
      _count: { select: { documents: true } },
      documents: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          type: true,
          status: true,
          originalFileName: true,
          createdAt: true,
        },
      },
    },
  });
  const hasMore = caretakers.length > limit;
  const items = caretakers.slice(0, limit);

  return {
    caretakers: items.map((caretaker) => ({
      id: caretaker.id,
      name: caretaker.user.name,
      email: caretaker.user.email,
      isActive: caretaker.user.isActive,
      city: caretaker.city,
      country: caretaker.country,
      verificationStatus: caretaker.verificationStatus,
      documentCount: caretaker._count.documents,
      documents: caretaker.documents,
      createdAt: caretaker.createdAt,
      updatedAt: caretaker.updatedAt,
    })),
    nextCursor: hasMore ? items.at(-1).id : null,
  };
}

export async function updateCaretakerProfile(userId, input) {
  const profile = await prisma.caretakerProfile.update({
    where: { userId },
    data: profileInputToData(input),
    select: profileSelect,
  });
  return serializeProfile(profile);
}

export async function deleteCaretakerProfile(userId) {
  const filesToDelete = await prisma.$transaction(async (transaction) => {
    const profile = await transaction.caretakerProfile.findUnique({
      where: { userId },
      select: {
        id: true,
        photoKey: true,
        documents: { select: { storageKey: true } },
        _count: { select: { bookings: true, reviews: true } },
      },
    });

    if (!profile) {
      throw new AppError('Caretaker profile not found.', 404);
    }

    if (profile._count.bookings > 0 || profile._count.reviews > 0) {
      throw new AppError(
        'Profiles with booking or review history cannot be deleted.',
        409,
      );
    }

    await transaction.caretakerProfile.delete({
      where: { id: profile.id },
    });
    return {
      photoKey: profile.photoKey,
      documentKeys: profile.documents.map(({ storageKey }) => storageKey),
    };
  });

  if (filesToDelete.photoKey) {
    await removeStoredFile('photo', filesToDelete.photoKey);
  }
  await Promise.all(
    filesToDelete.documentKeys.map((storageKey) =>
      removeStoredFile('document', storageKey),
    ),
  );
}

export async function updateCaretakerPhoto(userId, file) {
  const profile = await findProfileOrThrow(prisma, { userId }, {
    id: true,
    photoKey: true,
  });
  const storedFile = await storeUploadedFile(file, 'photo');

  try {
    await prisma.caretakerProfile.update({
      where: { userId },
      data: { photoKey: storedFile.storageKey },
      select: { id: true },
    });
  } catch (error) {
    await removeStoredFile('photo', storedFile.storageKey);
    throw error;
  }

  if (profile.photoKey) {
    await removeStoredFile('photo', profile.photoKey);
  }
  return getCaretakerProfile(userId);
}

export async function deleteCaretakerPhoto(userId) {
  const profile = await findProfileOrThrow(prisma, { userId }, {
    id: true,
    photoKey: true,
  });
  if (!profile.photoKey) {
    return getCaretakerProfile(userId);
  }

  await prisma.caretakerProfile.update({
    where: { userId },
    data: { photoKey: null },
    select: { id: true },
  });
  await removeStoredFile('photo', profile.photoKey);
  return getCaretakerProfile(userId);
}

export async function uploadCaretakerDocument(userId, type, file) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  const storedFile = await storeUploadedFile(file, 'document');

  try {
    const document = await prisma.$transaction(async (transaction) => {
      const createdDocument = await transaction.caretakerDocument.create({
        data: {
          caretakerProfileId: profile.id,
          type,
          originalFileName: sanitizeOriginalFileName(file.originalname),
          storageKey: storedFile.storageKey,
          mimeType: storedFile.mimeType,
        },
        select: documentSelect,
      });
      await transaction.caretakerProfile.update({
        where: { id: profile.id },
        data: { verificationStatus: 'IN_REVIEW' },
        select: { id: true },
      });
      return createdDocument;
    });
    return serializeDocument(document);
  } catch (error) {
    await removeStoredFile('document', storedFile.storageKey);
    throw error;
  }
}

export async function getCaretakerDocumentFile(documentId, userId, role) {
  const document = await prisma.caretakerDocument.findUnique({
    where: { id: documentId },
    select: {
      storageKey: true,
      originalFileName: true,
      mimeType: true,
      caretakerProfile: { select: { userId: true } },
    },
  });

  if (!document) {
    throw new AppError('Caretaker document not found.', 404);
  }
  if (role !== 'ADMIN' && document.caretakerProfile.userId !== userId) {
    throw new AppError('You are not authorized to access this document.', 403);
  }

  return {
    path: resolveStoredFilePath('document', document.storageKey),
    fileName: document.originalFileName,
    mimeType: document.mimeType,
  };
}

export async function getCaretakerAvailability(userId) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  const availability = await prisma.availability.findMany({
    where: { caretakerProfileId: profile.id },
    orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }],
    select: {
      id: true,
      weekday: true,
      startTime: true,
      endTime: true,
      isActive: true,
    },
  });
  return availability.map(formatAvailability);
}

export async function createCaretakerAvailability(userId, input) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  assertValidTimeRange(input.startTime, input.endTime);
  const availability = await prisma.availability.create({
    data: {
      caretakerProfileId: profile.id,
      weekday: input.weekday,
      startTime: timeAsDate(input.startTime),
      endTime: timeAsDate(input.endTime),
      isActive: input.isActive ?? true,
    },
    select: {
      id: true,
      weekday: true,
      startTime: true,
      endTime: true,
      isActive: true,
    },
  });
  return formatAvailability(availability);
}

export async function updateCaretakerAvailability(userId, availabilityId, input) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  const existing = await prisma.availability.findFirst({
    where: { id: availabilityId, caretakerProfileId: profile.id },
    select: { startTime: true, endTime: true },
  });
  if (!existing) {
    throw new AppError('Availability record not found.', 404);
  }

  const startTime =
    input.startTime ?? existing.startTime.toISOString().slice(11, 16);
  const endTime = input.endTime ?? existing.endTime.toISOString().slice(11, 16);
  assertValidTimeRange(startTime, endTime);

  const availability = await prisma.availability.update({
    where: { id: availabilityId },
    data: {
      ...(input.weekday !== undefined && { weekday: input.weekday }),
      ...(input.startTime !== undefined && {
        startTime: timeAsDate(input.startTime),
      }),
      ...(input.endTime !== undefined && { endTime: timeAsDate(input.endTime) }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
    },
    select: {
      id: true,
      weekday: true,
      startTime: true,
      endTime: true,
      isActive: true,
    },
  });
  return formatAvailability(availability);
}

export async function deleteCaretakerAvailability(userId, availabilityId) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  const result = await prisma.availability.deleteMany({
    where: { id: availabilityId, caretakerProfileId: profile.id },
  });
  if (result.count === 0) {
    throw new AppError('Availability record not found.', 404);
  }
}

function dateAsUtcDate(date) {
  return new Date(`${date}T00:00:00.000Z`);
}

async function assertAcceptedBookingsCovered(transaction, caretakerProfileId) {
  const [availabilityDates, bookings] = await Promise.all([
    transaction.availabilityDate.findMany({
      where: { caretakerProfileId },
      select: { startDate: true, endDate: true },
    }),
    transaction.booking.findMany({
      where: { caretakerProfileId, status: 'ACCEPTED' },
      select: { startDate: true, endDate: true },
    }),
  ]);
  const uncoveredBooking = bookings.find(
    (booking) =>
      !availabilityDates.some(
        (availabilityDate) =>
          availabilityDate.startDate <= booking.startDate &&
          availabilityDate.endDate >= booking.endDate,
      ),
  );
  if (uncoveredBooking) {
    throw new AppError(
      'Availability dates cannot be changed while an accepted booking would fall outside them.',
      409,
    );
  }
}

export async function getCaretakerAvailabilityDates(userId) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  const dates = await prisma.availabilityDate.findMany({
    where: { caretakerProfileId: profile.id },
    orderBy: [{ startDate: 'asc' }, { endDate: 'asc' }],
    select: { id: true, startDate: true, endDate: true },
  });
  return dates.map(formatAvailabilityDate);
}

export async function createCaretakerAvailabilityDate(userId, input) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  const date = await prisma.availabilityDate.create({
    data: {
      caretakerProfileId: profile.id,
      startDate: dateAsUtcDate(input.startDate),
      endDate: dateAsUtcDate(input.endDate),
    },
    select: { id: true, startDate: true, endDate: true },
  });
  return formatAvailabilityDate(date);
}

export async function updateCaretakerAvailabilityDate(
  userId,
  availabilityDateId,
  input,
) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  return prisma.$transaction(async (transaction) => {
    await lockCaretakerBookings(transaction, profile.id);
    const existing = await transaction.availabilityDate.findFirst({
      where: { id: availabilityDateId, caretakerProfileId: profile.id },
      select: { id: true, startDate: true, endDate: true },
    });
    if (!existing) {
      throw new AppError('Availability date record not found.', 404);
    }

    const startDate =
      input.startDate ?? existing.startDate.toISOString().slice(0, 10);
    const endDate = input.endDate ?? existing.endDate.toISOString().slice(0, 10);
    if (startDate > endDate) {
      throw new AppError('End date must be on or after start date.', 400);
    }

    const date = await transaction.availabilityDate.update({
      where: { id: existing.id },
      data: {
        ...(input.startDate !== undefined && {
          startDate: dateAsUtcDate(input.startDate),
        }),
        ...(input.endDate !== undefined && {
          endDate: dateAsUtcDate(input.endDate),
        }),
      },
      select: { id: true, startDate: true, endDate: true },
    });
    await assertAcceptedBookingsCovered(transaction, profile.id);
    return formatAvailabilityDate(date);
  });
}

export async function deleteCaretakerAvailabilityDate(userId, availabilityDateId) {
  const profile = await findProfileOrThrow(prisma, { userId }, { id: true });
  await prisma.$transaction(async (transaction) => {
    await lockCaretakerBookings(transaction, profile.id);
    const deleted = await transaction.availabilityDate.deleteMany({
      where: { id: availabilityDateId, caretakerProfileId: profile.id },
    });
    if (deleted.count === 0) {
      throw new AppError('Availability date record not found.', 404);
    }
    await assertAcceptedBookingsCovered(transaction, profile.id);
  });
}

export async function updateCaretakerVerification(caretakerProfileId, status) {
  return prisma.$transaction(async (transaction) => {
    await findProfileOrThrow(
      transaction,
      { id: caretakerProfileId },
      { id: true },
    );

    if (status === 'VERIFIED') {
      const documents = await transaction.caretakerDocument.findMany({
        where: { caretakerProfileId },
        select: { status: true },
      });
      if (
        documents.length === 0 ||
        documents.some((document) => document.status !== 'VERIFIED')
      ) {
        throw new AppError(
          'All submitted verification documents must be approved first.',
          409,
        );
      }
    }

    return transaction.caretakerProfile.update({
      where: { id: caretakerProfileId },
      data: { verificationStatus: status },
      select: {
        id: true,
        verificationStatus: true,
        updatedAt: true,
      },
    });
  });
}

export async function updateCaretakerDocumentStatus(documentId, status) {
  return prisma.$transaction(async (transaction) => {
    const document = await transaction.caretakerDocument.update({
      where: { id: documentId },
      data: { status, reviewedAt: new Date() },
      select: {
        ...documentSelect,
        caretakerProfileId: true,
      },
    });

    if (status === 'REJECTED') {
      await transaction.caretakerProfile.update({
        where: { id: document.caretakerProfileId },
        data: { verificationStatus: 'NEEDS_INFO' },
        select: { id: true },
      });
    }

    const { caretakerProfileId, ...safeDocument } = document;
    return serializeDocument(safeDocument);
  });
}
