import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/app-error.js';

function serializeReview(review) {
  return {
    id: review.id,
    bookingId: review.bookingId,
    caretakerProfileId: review.caretakerProfileId,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  };
}

export async function createStudentReview(userId, bookingId, input) {
  return prisma.$transaction(async (transaction) => {
    const student = await transaction.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!student) {
      throw new AppError('Student profile not found.', 404);
    }

    const booking = await transaction.booking.findFirst({
      where: {
        id: bookingId,
        studentProfileId: student.id,
      },
      select: {
        id: true,
        status: true,
        caretakerProfileId: true,
        review: { select: { id: true } },
      },
    });
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }
    if (booking.status !== 'COMPLETED') {
      throw new AppError('Only completed bookings can be reviewed.', 409);
    }
    if (booking.review) {
      throw new AppError('This booking already has a review.', 409);
    }

    try {
      const review = await transaction.review.create({
        data: {
          bookingId: booking.id,
          studentProfileId: student.id,
          caretakerProfileId: booking.caretakerProfileId,
          rating: input.rating,
          comment: input.comment ?? null,
        },
        select: {
          id: true,
          bookingId: true,
          caretakerProfileId: true,
          rating: true,
          comment: true,
          createdAt: true,
        },
      });
      return serializeReview(review);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new AppError('This booking already has a review.', 409);
      }
      throw error;
    }
  });
}
