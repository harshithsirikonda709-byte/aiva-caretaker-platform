import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/app-error.js';

const complaintSelect = {
  id: true,
  subject: true,
  description: true,
  status: true,
  priority: true,
  adminNotes: true,
  createdAt: true,
  updatedAt: true,
  student: {
    select: {
      id: true,
      user: {
        select: { id: true, name: true, email: true, isActive: true },
      },
    },
  },
  caretaker: {
    select: {
      id: true,
      user: { select: { name: true } },
    },
  },
  booking: {
    select: { id: true, status: true, startDate: true, endDate: true },
  },
};

function serializeComplaint(complaint) {
  return {
    id: complaint.id,
    subject: complaint.subject,
    description: complaint.description,
    status: complaint.status,
    priority: complaint.priority,
    adminNotes: complaint.adminNotes,
    createdAt: complaint.createdAt,
    updatedAt: complaint.updatedAt,
    student: {
      profileId: complaint.student.id,
      userId: complaint.student.user.id,
      name: complaint.student.user.name,
      email: complaint.student.user.email,
      isActive: complaint.student.user.isActive,
    },
    caretaker: complaint.caretaker
      ? {
          profileId: complaint.caretaker.id,
          name: complaint.caretaker.user.name,
        }
      : null,
    booking: complaint.booking,
  };
}

export async function createStudentComplaint(userId, input) {
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!student) {
    throw new AppError('Student profile not found.', 404);
  }

  let caretakerProfileId = input.caretakerProfileId ?? null;
  if (input.bookingId) {
    const booking = await prisma.booking.findFirst({
      where: { id: input.bookingId, studentProfileId: student.id },
      select: { caretakerProfileId: true },
    });
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }
    if (
      caretakerProfileId &&
      caretakerProfileId !== booking.caretakerProfileId
    ) {
      throw new AppError('Caretaker does not match the booking.', 400);
    }
    caretakerProfileId = booking.caretakerProfileId;
  } else if (caretakerProfileId) {
    const caretaker = await prisma.caretakerProfile.findUnique({
      where: { id: caretakerProfileId },
      select: { id: true },
    });
    if (!caretaker) {
      throw new AppError('Caretaker profile not found.', 404);
    }
  }

  const complaint = await prisma.complaint.create({
    data: {
      studentProfileId: student.id,
      caretakerProfileId,
      bookingId: input.bookingId,
      subject: input.subject,
      description: input.description,
    },
    select: complaintSelect,
  });
  return serializeComplaint(complaint);
}

export async function listAdminComplaints(query) {
  const where = {
    ...(query.status && { status: query.status }),
    ...(query.priority && { priority: query.priority }),
    ...(query.search && {
      OR: [
        { subject: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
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
  const [total, complaints] = await Promise.all([
    prisma.complaint.count({ where }),
    prisma.complaint.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: complaintSelect,
    }),
  ]);
  return {
    complaints: complaints.map(serializeComplaint),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

export async function updateAdminComplaint(complaintId, input) {
  const complaint = await prisma.complaint.update({
    where: { id: complaintId },
    data: input,
    select: complaintSelect,
  });
  return serializeComplaint(complaint);
}
