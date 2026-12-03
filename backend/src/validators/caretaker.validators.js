import { z } from 'zod';

const textArray = (maxItems, maxLength) =>
  z
    .array(z.string().trim().min(1).max(maxLength))
    .max(maxItems)
    .refine((values) => new Set(values).size === values.length, {
      message: 'Values must be unique.',
    });

const priceSchema = z
  .number()
  .finite()
  .min(0)
  .max(99999999.99)
  .refine((price) => Number(price.toFixed(2)) === price, {
    message: 'Monthly price must have at most 2 decimal places.',
  });

const queryDecimal = z
  .string()
  .trim()
  .min(1)
  .regex(/^\d+(?:\.\d{1,2})?$/)
  .transform(Number)
  .pipe(z.number().finite());
const budgetQuery = queryDecimal.pipe(
  z.number().min(0).max(99999999.99),
);
const experienceQuery = z
  .string()
  .trim()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(0).max(80));
const budgetFilterQuery = z
  .union([
    budgetQuery,
    z.enum(['all', 'under-2500', '2500-3500', 'over-3500']),
  ])
  .transform((value) => (value === 'all' ? undefined : value))
  .optional();
const filterText = (maxLength) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((value) =>
      value === '' || value.toLowerCase() === 'all' ? undefined : value,
    )
    .optional();

const monthlyPricesSchema = z
  .array(
    z
      .object({
        name: z.string().trim().min(1).max(100),
        monthlyPrice: priceSchema,
        features: textArray(30, 200).optional(),
        popular: z.boolean().optional(),
      })
      .strict(),
  )
  .max(20);

const createProfileFields = z.object({
  city: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(1).max(30).nullable().optional(),
  country: z.string().trim().min(1).max(100).nullable().optional(),
  headline: z.string().trim().min(1).max(160).nullable().optional(),
  neighborhood: z.string().trim().min(1).max(160).nullable().optional(),
  introduction: z.string().trim().min(1).max(3000).nullable().optional(),
  experienceYears: z.number().int().min(0).max(80).optional(),
  languages: textArray(20, 64).optional(),
  skills: textArray(50, 100).optional(),
  qualifications: textArray(50, 200).optional(),
  monthlyPrices: monthlyPricesSchema.nullable().optional(),
});

export const caretakerProfileCreateSchema = z.object({
  body: createProfileFields.strict(),
});

export const caretakerProfileUpdateSchema = z.object({
  body: createProfileFields
    .partial()
    .strict()
    .refine((profile) => Object.keys(profile).length > 0, {
      message: 'Provide at least one profile field to update.',
    }),
});

const weekdaySchema = z.enum([
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]);
const timeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, {
  message: 'Time must use the 24-hour HH:mm format.',
});

export const availabilityCreateSchema = z.object({
  body: z
    .object({
      weekday: weekdaySchema,
      startTime: timeSchema,
      endTime: timeSchema,
      isActive: z.boolean().optional(),
    })
    .strict()
    .refine((availability) => availability.startTime < availability.endTime, {
      message: 'End time must be later than start time.',
      path: ['endTime'],
    }),
});

export const availabilityUpdateSchema = z.object({
  body: z
    .object({
      weekday: weekdaySchema.optional(),
      startTime: timeSchema.optional(),
      endTime: timeSchema.optional(),
      isActive: z.boolean().optional(),
    })
    .strict()
    .refine((availability) => Object.keys(availability).length > 0, {
      message: 'Provide at least one availability field to update.',
    })
    .refine(
      ({ startTime, endTime }) =>
        startTime === undefined ||
        endTime === undefined ||
        startTime < endTime,
      {
        message: 'End time must be later than start time.',
        path: ['endTime'],
      },
    ),
});

export const availabilityUpdateRequestSchema = z.object({
  params: z.object({ availabilityId: z.string().min(1) }),
  body: availabilityUpdateSchema.shape.body,
});

export const documentUploadSchema = z.object({
  body: z
    .object({
      type: z.enum([
        'GOVERNMENT_ID',
        'BACKGROUND_CHECK',
        'CERTIFICATION',
        'OTHER',
      ]),
    })
    .strict(),
});

export const availabilityIdParamsSchema = z.object({
  params: z.object({ availabilityId: z.string().min(1) }),
});

const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, 'Date must be a valid calendar date in YYYY-MM-DD format.');

const availabilityDateFields = z
  .object({
    startDate: dateOnlySchema,
    endDate: dateOnlySchema,
  })
  .strict();

export const availabilityDateCreateSchema = z.object({
  body: availabilityDateFields.refine(
    ({ startDate, endDate }) => startDate <= endDate,
    {
      message: 'End date must be on or after start date.',
      path: ['endDate'],
    },
  ),
});

const availabilityDateUpdateBodySchema = availabilityDateFields
  .partial()
  .strict()
  .refine(
    ({ startDate, endDate }) =>
      startDate === undefined ||
      endDate === undefined ||
      startDate <= endDate,
    {
      message: 'End date must be on or after start date.',
      path: ['endDate'],
    },
  )
  .refine((fields) => Object.keys(fields).length > 0, {
    message: 'Provide at least one availability date to update.',
  });

export const availabilityDateUpdateSchema = z.object({
  params: z.object({ availabilityDateId: z.string().min(1) }),
  body: availabilityDateUpdateBodySchema,
});

export const availabilityDateIdParamsSchema = z.object({
  params: z.object({ availabilityDateId: z.string().min(1) }),
});

export const caretakerProfileIdParamsSchema = z.object({
  params: z.object({ caretakerProfileId: z.string().min(1) }),
});

export const caretakerReviewListQuerySchema = z.object({
  query: z
    .object({
      status: z
        .enum(['PENDING', 'IN_REVIEW', 'VERIFIED', 'REJECTED', 'NEEDS_INFO'])
        .optional(),
      search: z.string().trim().min(1).max(120).optional(),
      isActive: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true')
        .optional(),
      limit: z.coerce.number().int().min(1).max(100).default(25),
      cursor: z.string().min(1).optional(),
    })
    .strict(),
});

const publicCaretakerListQuery = z
  .object({
    search: filterText(120),
    location: filterText(160),
    language: filterText(64),
    availability: z
      .union([
        z.enum([
          'Full-Time',
          'Morning & Evening',
          'Evening Visits',
          'Weekends & Evenings',
        ]),
        z.literal('All'),
      ])
      .transform((value) => (value === 'All' ? undefined : value))
      .optional(),
    budget: budgetFilterQuery,
    minBudget: budgetQuery.optional(),
    maxBudget: budgetQuery.optional(),
    experience: experienceQuery.optional(),
    minExperience: experienceQuery.optional(),
    maxExperience: experienceQuery.optional(),
    rating: queryDecimal.pipe(z.number().min(0).max(5)).optional(),
    minRating: queryDecimal.pipe(z.number().min(0).max(5)).optional(),
    sort: z
      .enum([
        'recommended',
        'rating-desc',
        'price-asc',
        'price-desc',
        'exp-desc',
      ])
      .default('recommended'),
    page: z.coerce.number().int().min(1).max(1000000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12),
  })
  .strict()
  .refine(
    ({ minBudget, maxBudget, budget }) => {
      const upperBounds = [
        maxBudget,
        typeof budget === 'number' ? budget : undefined,
      ].filter(
        (value) => value !== undefined,
      );
      return (
        minBudget === undefined ||
        upperBounds.length === 0 ||
        minBudget <= Math.min(...upperBounds)
      );
    },
    {
      message: 'minBudget cannot exceed maxBudget.',
      path: ['minBudget'],
    },
  )
  .refine(
    ({ experience, minExperience, maxExperience }) => {
      const lowerBounds = [experience, minExperience].filter(
        (value) => value !== undefined,
      );
      return (
        maxExperience === undefined ||
        lowerBounds.length === 0 ||
        Math.max(...lowerBounds) <= maxExperience
      );
    },
    {
      message: 'minExperience cannot exceed maxExperience.',
      path: ['minExperience'],
    },
  );

export const publicCaretakerListQuerySchema = z.object({
  query: publicCaretakerListQuery,
});

export const publicCaretakerIdParamsSchema = z.object({
  params: z.object({ caretakerId: z.string().min(1) }),
});

export const documentIdParamsSchema = z.object({
  params: z.object({ documentId: z.string().min(1) }),
});

export const caretakerVerificationUpdateSchema = z.object({
  params: z.object({ caretakerProfileId: z.string().min(1) }),
  body: z
    .object({
      status: z.enum(['IN_REVIEW', 'VERIFIED', 'REJECTED', 'NEEDS_INFO']),
    })
    .strict(),
});

export const documentStatusUpdateSchema = z.object({
  params: z.object({ documentId: z.string().min(1) }),
  body: z.object({ status: z.enum(['VERIFIED', 'REJECTED']) }).strict(),
});
