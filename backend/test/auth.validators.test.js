import assert from 'node:assert/strict';
import test from 'node:test';
import {
  caretakerRegistrationSchema,
  loginSchema,
  studentRegistrationSchema,
} from '../src/validators/auth.validators.js';

test('student registration normalizes email and fixes the role to student', () => {
  const result = studentRegistrationSchema.safeParse({
    body: {
      name: '  Asha Rao ',
      email: ' ASHA.RAO@example.com ',
      password: 'a-strong-password',
    },
  });

  assert.equal(result.success, true);
  assert.equal(result.data.body.email, 'asha.rao@example.com');
  assert.equal(result.data.body.name, 'Asha Rao');
});

test('registration rejects role injection and caretaker registrations without a city', () => {
  const studentResult = studentRegistrationSchema.safeParse({
    body: {
      name: 'Asha Rao',
      email: 'asha@example.com',
      password: 'a-strong-password',
      role: 'ADMIN',
    },
  });
  const caretakerResult = caretakerRegistrationSchema.safeParse({
    body: {
      name: 'Ravi Singh',
      email: 'ravi@example.com',
      password: 'a-strong-password',
    },
  });

  assert.equal(studentResult.success, false);
  assert.equal(caretakerResult.success, false);
});

test('login rejects passwords over bcrypt byte length', () => {
  const result = loginSchema.safeParse({
    body: {
      email: 'asha@example.com',
      password: '🔐'.repeat(19),
    },
  });

  assert.equal(result.success, false);
});
