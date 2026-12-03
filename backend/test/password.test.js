import assert from 'node:assert/strict';
import test from 'node:test';
import { comparePassword, hashPassword } from '../src/utils/password.js';

test('password hashes are not plaintext and compare only against the original password', async () => {
  const password = 'a-strong-password';
  const passwordHash = await hashPassword(password);

  assert.notEqual(passwordHash, password);
  assert.match(passwordHash, /^\$2[aby]\$12\$/);
  assert.equal(await comparePassword(password, passwordHash), true);
  assert.equal(await comparePassword('a-different-password', passwordHash), false);
});
