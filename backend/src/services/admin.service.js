import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/app-error.js';
import { dateOnly } from '../utils/booking-calculations.js';

function serializeStudent(user) {
  const profile = user.studentProfile;
  return {
    id: user.id,
    profileId: profile?.id ?? null,
    name: user.name,
    email: user.email,
    isActive: user.isActive,
    university: profile?.university ?? profile?.college ?? null,
    city: profile?.city ?? null,
    country: profile?.country ?? null,
    bookingCount: profile?._count.bookings ?? 0,
    complaintCount: profile?._count.complaints ?? 0,
    createdAt: user.createdAt,
  };
}

const studentSelect = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  createdAt: true,
  studentProfile: {
    select: {
      id: true,
      university: true,
      college: true,
      city: true,
      country: true,
      phone: true,
      _count: { select: { bookings: true, complaints: true } },
    },
  },
};

export async function listAdminStudents(query) {
  const where = {
    role: 'STUDENT',
    ...(query.isActive !== undefined && { isActive: query.isActive }),
    ...(query.search && {
      OR: [
        { name: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        {
          studentProfile: {
            is: {
              OR: [
                { city: { contains: query.search, mode: 'insensitive' } },
                {
                  university: {
                    contains: query.search,
                    mode: 'insensitive',
                  },
                },
              ],
            },
          },
        },
      ],
    }),
  };
  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: studentSelect,
    }),
  ]);
  return {
    students: users.map(serializeStudent),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

export async function getAdminStudent(userId) {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: 'STUDENT' },
    select: {
      ...studentSelect,
      studentProfile: {
        select: {
          ...studentSelect.studentProfile.select,
          language: true,
          budget: true,
          preferences: true,
          emergencyContactName: true,
          emergencyContactPhone: true,
        },
      },
    },
  });
  if (!user) {
    throw new AppError('Student account not found.', 404);
  }
  return {
    ...serializeStudent(user),
    profile: user.studentProfile
      ? {
          id: user.studentProfile.id,
          phone: user.studentProfile.phone,
          university:
            user.studentProfile.university ?? user.studentProfile.college,
          college: user.studentProfile.college,
          city: user.studentProfile.city,
          country: user.studentProfile.country,
          language: user.studentProfile.language,
          budget: user.studentProfile.budget?.toString() ?? null,
          preferences: user.studentProfile.preferences,
          bookingCount: user.studentProfile._count.bookings,
          complaintCount: user.studentProfile._count.complaints,
          emergencyContact:
            user.studentProfile.emergencyContactName ||
            user.studentProfile.emergencyContactPhone
              ? {
                  name: user.studentProfile.emergencyContactName,
                  phone: user.studentProfile.emergencyContactPhone,
                }
              : null,
        }
      : null,
  };
}

export async function updateAdminUserStatus(userId, isActive) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, isActive: true },
  });
  if (!user || !['STUDENT', 'CARETAKER'].includes(user.role)) {
    throw new AppError('Student or caretaker account not found.', 404);
  }
  if (user.isActive === isActive) {
    return { id: user.id, role: user.role, isActive: user.isActive };
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { isActive, tokenVersion: { increment: 1 } },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      updatedAt: true,
    },
  });
  return updated;
}

function serializeBooking(booking) {
  return {
    id: booking.id,
    packageName: booking.packageName,
    durationMonths: booking.durationMonths,
    startDate: dateOnly(booking.startDate),
    endDate: dateOnly(booking.endDate),
    monthlyPrice: booking.monthlyPrice.toNumber(),
    estimatedTotalPrice: booking.estimatedTotalPrice.toNumber(),
    status: booking.status,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
    student: {
      profileId: booking.student.id,
      name: booking.student.user.name,
    },
    caretaker: {
      profileId: booking.caretaker.id,
      name: booking.caretaker.user.name,
    },
  };
}

const adminBookingSelect = {
  id: true,
  packageName: true,
  durationMonths: true,
  startDate: true,
  endDate: true,
  monthlyPrice: true,
  estimatedTotalPrice: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  student: {
    select: { id: true, user: { select: { name: true } } },
  },
  caretaker: {
    select: { id: true, user: { select: { name: true } } },
  },
};

export async function listAdminBookings(query) {
  const where = {
    ...(query.status && { status: query.status }),
    ...(query.search && {
      OR: [
        { id: { contains: query.search, mode: 'insensitive' } },
        {
          student: {
            is: {
              user: {
                is: { name: { contains: query.search, mode: 'insensitive' } },
              },
            },
          },
        },
        {
          caretaker: {
            is: {
              user: {
                is: { name: { contains: query.search, mode: 'insensitive' } },
              },
            },
          },
        },
      ],
    }),
  };
  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: adminBookingSelect,
    }),
  ]);
  return {
    bookings: bookings.map(serializeBooking),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

export async function updateAdminBookingStatus(bookingId, status) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { status: true, endDate: true },
  });
  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }
  const allowed =
    (booking.status === 'PENDING' &&
      ['REJECTED', 'CANCELLED'].includes(status)) ||
    (booking.status === 'ACCEPTED' &&
      ['CANCELLED', 'COMPLETED'].includes(status));
  if (!allowed) {
    throw new AppError('This booking status transition is not allowed.', 409);
  }

  const today = dateOnly(new Date());
  if (status === 'COMPLETED' && dateOnly(booking.endDate) > today) {
    throw new AppError('A booking cannot be completed before its end date.', 409);
  }
  const updated = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      status: booking.status,
      ...(status === 'COMPLETED' && {
        endDate: { lte: new Date(`${today}T00:00:00.000Z`) },
      }),
    },
    data: { status },
  });
  if (updated.count === 0) {
    throw new AppError('Booking status changed; refresh and try again.', 409);
  }
  const result = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: adminBookingSelect,
  });
  return serializeBooking(result);
}

export async function listAdminReviews(query) {
  const where = {
    ...(query.isVisible !== undefined && { isVisible: query.isVisible }),
    ...(query.search && {
      OR: [
        { comment: { contains: query.search, mode: 'insensitive' } },
        {
          student: {
            is: {
              user: {
                is: { name: { contains: query.search, mode: 'insensitive' } },
              },
            },
          },
        },
        {
          caretaker: {
            is: {
              user: {
                is: { name: { contains: query.search, mode: 'insensitive' } },
              },
            },
          },
        },
      ],
    }),
  };
  const [total, reviews] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: {
        id: true,
        rating: true,
        comment: true,
        isVisible: true,
        createdAt: true,
        student: { select: { user: { select: { name: true } } } },
        caretaker: { select: { user: { select: { name: true } } } },
      },
    }),
  ]);
  return {
    reviews: reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      isVisible: review.isVisible,
      createdAt: review.createdAt,
      studentName: review.student.user.name,
      caretakerName: review.caretaker.user.name,
    })),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

export async function updateAdminReviewVisibility(reviewId, isVisible) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true },
  });
  if (!review) {
    throw new AppError('Review not found.', 404);
  }
  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: { isVisible },
    select: {
      id: true,
      rating: true,
      comment: true,
      isVisible: true,
      createdAt: true,
      student: { select: { user: { select: { name: true } } } },
      caretaker: { select: { user: { select: { name: true } } } },
    },
  });
  return {
    id: updated.id,
    rating: updated.rating,
    comment: updated.comment,
    isVisible: updated.isVisible,
    createdAt: updated.createdAt,
    studentName: updated.student.user.name,
    caretakerName: updated.caretaker.user.name,
  };
}

export async function getAdminDashboardStats() {
  const [
    totalStudents,
    activeStudents,
    totalCaretakers,
    activeCaretakers,
    verificationCounts,
    pendingDocuments,
    bookingGroups,
    totalComplaints,
    openComplaints,
    reviewSummary,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.user.count({ where: { role: 'STUDENT', isActive: true } }),
    prisma.user.count({ where: { role: 'CARETAKER' } }),
    prisma.user.count({ where: { role: 'CARETAKER', isActive: true } }),
    prisma.caretakerProfile.groupBy({
      by: ['verificationStatus'],
      _count: { _all: true },
    }),
    prisma.caretakerDocument.count({ where: { status: 'PENDING' } }),
    prisma.booking.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    prisma.complaint.count(),
    prisma.complaint.count({ where: { status: { in: ['OPEN', 'IN_REVIEW'] } } }),
    prisma.review.aggregate({
      where: { isVisible: true },
      _avg: { rating: true },
      _count: { _all: true },
    }),
  ]);
  return {
    users: {
      total: totalStudents + totalCaretakers,
      active: activeStudents + activeCaretakers,
      suspended:
        totalStudents +
        totalCaretakers -
        activeStudents -
        activeCaretakers,
    },
    students: {
      total: totalStudents,
      active: activeStudents,
      suspended: totalStudents - activeStudents,
    },
    caretakers: {
      total: totalCaretakers,
      active: activeCaretakers,
      suspended: totalCaretakers - activeCaretakers,
      verification: Object.fromEntries(
        verificationCounts.map(({ verificationStatus, _count }) => [
          verificationStatus,
          _count._all,
        ]),
      ),
      pendingDocuments,
    },
    bookings: {
      total: bookingGroups.reduce((total, row) => total + row._count._all, 0),
      byStatus: Object.fromEntries(
        bookingGroups.map(({ status, _count }) => [status, _count._all]),
      ),
    },
    complaints: { total: totalComplaints, open: openComplaints },
    reviews: {
      total: reviewSummary._count._all,
      averageRating: Number(reviewSummary._avg.rating ?? 0),
    },
  };
}
