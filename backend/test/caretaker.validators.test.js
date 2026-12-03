import assert from 'node:assert/strict';
import test from 'node:test';
import { requireRole } from '../src/middleware/require-role.js';
import {
  availabilityCreateSchema,
  caretakerProfileCreateSchema,
  caretakerProfileUpdateSchema,
  publicCaretakerListQuerySchema,
  caretakerReviewListQuerySchema,
  caretakerVerificationUpdateSchema,
  documentUploadSchema,
} from '../src/validators/caretaker.validators.js';
import { storeUploadedFile } from '../src/utils/upload-storage.js';

test('caretaker profile accepts supported profile and pricing fields', () => {
  const result = caretakerProfileCreateSchema.safeParse({
    body: {
      city: 'Pune',
      country: 'India',
      introduction: 'Experienced student companion.',
      experienceYears: 8,
      languages: ['Hindi', 'Marathi'],
      skills: ['Meal preparation', 'Check-ins'],
      qualifications: ['First aid'],
      monthlyPrices: [
        { name: 'Companion Care', monthlyPrice: 3499, features: ['Visits'] },
      ],
    },
  });

  assert.equal(result.success, true);
});

test('caretakers cannot update verification status through profile APIs', () => {
  const result = caretakerProfileUpdateSchema.safeParse({
    body: { verificationStatus: 'VERIFIED' },
  });
  const emptyUpdate = caretakerProfileUpdateSchema.safeParse({ body: {} });

  assert.equal(result.success, false);
  assert.equal(emptyUpdate.success, false);
});

test('availability requires a valid increasing time range', () => {
  const valid = availabilityCreateSchema.safeParse({
    body: {
      weekday: 'MONDAY',
      startTime: '09:00',
      endTime: '17:00',
    },
  });
  const invalid = availabilityCreateSchema.safeParse({
    body: {
      weekday: 'MONDAY',
      startTime: '17:00',
      endTime: '09:00',
    },
  });

  assert.equal(valid.success, true);
  assert.equal(invalid.success, false);
});

test('document upload accepts only supported document categories', () => {
  assert.equal(
    documentUploadSchema.safeParse({ body: { type: 'GOVERNMENT_ID' } }).success,
    true,
  );
  assert.equal(
    documentUploadSchema.safeParse({ body: { type: 'PASSPORT' } }).success,
    false,
  );
});

test('verification uploads reject files without a supported file signature', async () => {
  await assert.rejects(
    storeUploadedFile(
      { buffer: Buffer.from('not a document'), originalname: 'id.pdf' },
      'document',
    ),
    { statusCode: 400 },
  );
});

test('only admins pass the caretaker verification route guard', () => {
  let caretakerError;
  let adminError;
  requireRole('ADMIN')(
    { auth: { role: 'CARETAKER' } },
    {},
    (error) => {
      caretakerError = error;
    },
  );
  requireRole('ADMIN')(
    { auth: { role: 'ADMIN' } },
    {},
    (error) => {
      adminError = error;
    },
  );

  assert.equal(caretakerError.statusCode, 403);
  assert.equal(adminError, undefined);
});

test('admins can set caretaker verification status only through the admin schema', () => {
  const result = caretakerVerificationUpdateSchema.safeParse({
    params: { caretakerProfileId: 'profile-id' },
    body: { status: 'VERIFIED' },
  });

  assert.equal(result.success, true);
});

test('admin caretaker list validates status and pagination filters', () => {
  const result = caretakerReviewListQuerySchema.safeParse({
    query: { status: 'PENDING', limit: '10' },
  });

  assert.equal(result.success, true);
  assert.equal(result.data.query.limit, 10);
});

test('public caretaker filters validate ranges and pagination', () => {
  const valid = publicCaretakerListQuerySchema.safeParse({
    query: {
      location: 'Pune',
      language: 'Hindi',
      minBudget: '2500',
      maxBudget: '3500',
      minExperience: '4',
      minRating: '4.5',
      sort: 'rating-desc',
      page: '2',
      pageSize: '10',
    },
  });
  const invalidRange = publicCaretakerListQuerySchema.safeParse({
    query: { minBudget: '3500', maxBudget: '2500' },
  });
  const invalidFilter = publicCaretakerListQuerySchema.safeParse({
    query: { language: '', minRating: '5.1' },
  });

  assert.equal(valid.success, true);
  assert.equal(valid.data.query.pageSize, 10);
  assert.equal(invalidRange.success, false);
  assert.equal(invalidFilter.success, false);
});

test('public caretaker filters accept the React directory filter values', () => {
  const result = publicCaretakerListQuerySchema.safeParse({
    query: {
      search: '',
      location: 'All',
      language: 'All',
      availability: 'Morning & Evening',
      budget: '2500-3500',
      minExperience: '4',
      sort: 'exp-desc',
    },
  });

  assert.equal(result.success, true);
  assert.equal(result.data.query.location, undefined);
  assert.equal(result.data.query.budget, '2500-3500');
});
