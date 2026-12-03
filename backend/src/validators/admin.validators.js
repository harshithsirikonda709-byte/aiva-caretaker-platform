import { z } from 'zod';

const pageQuery = {
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  search: z.string().trim().min(1).max(120).optional(),
};

export const adminStudentListQuerySchema = z.object({
  query: z
    .object({
      ...pageQuery,
      isActive: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true')
        .optional(),
    })
    .strict(),
});

export const adminStudentParamsSchema = z.object({
  params: z.object({ userId: z.string().min(1).max(64) }),
});

export const adminUserStatusSchema = z.object({
  params: z.object({ userId: z.string().min(1).max(64) }),
  body: z.object({ isActive: z.boolean() }).strict(),
});

export const adminBookingListQuerySchema = z.object({
  query: z
    .object({
      ...pageQuery,
      status: z
        .enum(['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED'])
        .optional(),
    })
    .strict(),
});

export const adminBookingStatusSchema = z.object({
  params: z.object({ bookingId: z.string().min(1).max(64) }),
  body: z
    .object({
      status: z.enum(['CANCELLED', 'REJECTED', 'COMPLETED']),
    })
    .strict(),
});

export const adminReviewListQuerySchema = z.object({
  query: z
    .object({
      ...pageQuery,
      isVisible: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true')
        .optional(),
    })
    .strict(),
});

export const adminReviewVisibilitySchema = z.object({
  params: z.object({ reviewId: z.string().min(1).max(64) }),
  body: z.object({ isVisible: z.boolean() }).strict(),
});

export const adminComplaintListQuerySchema = z.object({
  query: z
    .object({
      ...pageQuery,
      status: z.enum(['OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED']).optional(),
      priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).optional(),
    })
    .strict(),
});

export const adminComplaintUpdateSchema = z.object({
  params: z.object({ complaintId: z.string().min(1).max(64) }),
  body: z
    .object({
      status: z.enum(['OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED']).optional(),
      priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).optional(),
      adminNotes: z.string().trim().max(5000).nullable().optional(),
    })
    .strict()
    .refine((fields) => Object.keys(fields).length > 0, {
      message: 'Provide at least one complaint field to update.',
    }),
});
