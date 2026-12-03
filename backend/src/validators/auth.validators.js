import { z } from 'zod';

const emailSchema = z.string().trim().toLowerCase().email().max(254);
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine(
    (password) => Buffer.byteLength(password, 'utf8') <= 72,
    'Password must be 72 bytes or less',
  );
const loginPasswordSchema = z
  .string()
  .min(1)
  .refine(
    (password) => Buffer.byteLength(password, 'utf8') <= 72,
    'Password must be 72 bytes or less',
  );

const commonRegistrationSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: emailSchema,
  password: passwordSchema,
});

export const studentRegistrationSchema = z.object({
  body: commonRegistrationSchema
    .extend({
      phone: z.string().trim().max(30).optional(),
      college: z.string().trim().max(160).optional(),
      university: z.string().trim().max(160).optional(),
      city: z.string().trim().max(120).optional(),
      course: z.string().trim().max(120).optional(),
      yearOfStudy: z.number().int().min(1).max(20).optional(),
    })
    .strict(),
});

export const caretakerRegistrationSchema = z.object({
  body: commonRegistrationSchema
    .extend({
      city: z.string().trim().min(1).max(120),
      phone: z.string().trim().max(30).optional(),
      headline: z.string().trim().max(160).optional(),
      bio: z.string().trim().max(2000).optional(),
      experienceYears: z.number().int().min(0).max(80).optional(),
    })
    .strict(),
});

export const loginSchema = z.object({
  body: z
    .object({
      email: emailSchema,
      password: loginPasswordSchema,
    })
    .strict(),
});
