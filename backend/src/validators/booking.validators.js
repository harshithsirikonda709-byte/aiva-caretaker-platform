import { z } from 'zod';

const allowedDurations = new Set([1, 2, 3, 6, 9, 12]);
const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsedDate = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === value
    );
  }, 'Start date must be a valid calendar date in YYYY-MM-DD format.');

export const bookingCreateSchema = z.object({
  body: z
    .object({
      caretakerId: z.string().trim().min(1).max(64),
      packageId: z.string().trim().min(1).max(100),
      durationMonths: z
        .number()
        .int()
        .refine((duration) => allowedDurations.has(duration), {
          message: 'Duration must be 1, 2, 3, 6, 9, or 12 months.',
        }),
      startDate: dateOnlySchema,
      preferredDay: z
        .enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
        .optional(),
      preferredSlot: z.string().trim().min(1).max(80).optional(),
    })
    .strict(),
});

export const bookingIdParamsSchema = z.object({
  params: z.object({ bookingId: z.string().min(1).max(64) }),
});

export const bookingListQuerySchema = z.object({
  query: z
    .object({
      status: z
        .enum([
          'PENDING',
          'ACCEPTED',
          'REJECTED',
          'CANCELLED',
          'COMPLETED',
        ])
        .optional(),
      page: z.coerce.number().int().min(1).max(1000000).default(1),
      pageSize: z.coerce.number().int().min(1).max(100).default(25),
    })
    .strict(),
});
