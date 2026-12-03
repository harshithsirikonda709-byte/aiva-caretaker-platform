import assert from 'node:assert/strict';
import test from 'node:test';

process.env.DATABASE_URL ??=
  'postgresql://test:test@localhost:5432/carecircle_test?schema=public';
process.env.JWT_SECRET ??=
  'unit-test-secret-that-is-long-enough-to-pass-validation';
process.env.NODE_ENV = 'test';

const { signAccessToken, verifyAccessToken } = await import('../src/utils/jwt.js');

test('access tokens contain the subject, role, and token version', () => {
  const token = signAccessToken({
    sub: 'user-123',
    role: 'CARETAKER',
    tokenVersion: 4,
  });
  const claims = verifyAccessToken(token);

  assert.equal(claims.sub, 'user-123');
  assert.equal(claims.role, 'CARETAKER');
  assert.equal(claims.tokenVersion, 4);
});
