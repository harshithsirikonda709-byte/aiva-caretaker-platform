import { z } from 'zod';

const nullableText = (maxLength) =>
  z.string().trim().min(1).max(maxLength).nullable().optional();

const emergencyContactSchema = z
  .object({
    name: z.string().trim().min(1).max(100).nullable().optional(),
    phone: z.string().trim().min(1).max(30).nullable().optional(),
  })
  .strict()
  .refine((contact) => Object.keys(contact).length > 0, {
    message: 'Provide at least one emergency contact field.',
  });

export const studentProfileUpdateSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1).max(100).optional(),
      phone: nullableText(30),
      university: nullableText(160),
      city: nullableText(120),
      country: nullableText(100),
      language: nullableText(100),
      budget: z
        .number()
        .finite()
        .min(0)
        .max(99999999.99)
        .refine((budget) => Number(budget.toFixed(2)) === budget, {
          message: 'Budget must have at most 2 decimal places.',
        })
        .nullable()
        .optional(),
      preferences: z.record(z.string(), z.unknown()).nullable().optional(),
      emergencyContact: emergencyContactSchema.nullable().optional(),
    })
    .strict()
    .refine((profile) => Object.keys(profile).length > 0, {
      message: 'Provide at least one profile field to update.',
    }),
});

export const studentReviewCreateSchema = z.object({
  params: z.object({ bookingId: z.string().min(1).max(64) }),
  body: z
    .object({
      rating: z.number().int().min(1).max(5),
      comment: z.string().trim().min(1).max(2000).nullable().optional(),
    })
    .strict(),
});

export const studentComplaintCreateSchema = z.object({
  body: z
    .object({
      subject: z.string().trim().min(1).max(160),
      description: z.string().trim().min(1).max(5000),
      bookingId: z.string().min(1).max(64).optional(),
      caretakerProfileId: z.string().min(1).max(64).optional(),
    })
    .strict(),
});
