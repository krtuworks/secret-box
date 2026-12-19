'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createCipheriv, randomBytes } = require('node:crypto');
const { encryptSecret, decryptSecret } = require('../index.cjs');

const KEY = randomBytes(32);

test('round trip, including non-ASCII and empty text', () => {
  for (const s of ['sk_example_123', 'pässwörd 密码', '']) assert.equal(decryptSecret(KEY, encryptSecret(KEY, s)), s);
});

test('blob layout is IV(12) + tag(16) + body, and each seal uses a fresh IV', () => {
  const a = encryptSecret(KEY, 'abc');
  assert.equal(a.length, 12 + 16 + 3);
  assert.notDeepEqual(a, encryptSecret(KEY, 'abc'));
});

test('a blob sealed independently with the documented layout still decrypts (existing ciphertexts)', () => {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', KEY, iv);
  const body = Buffer.concat([c.update('legacy', 'utf8'), c.final()]);
  assert.equal(decryptSecret(KEY, Buffer.concat([iv, c.getAuthTag(), body])), 'legacy');
});

test('wrong key and tampered blob are rejected; control: right key passes', () => {
  const blob = encryptSecret(KEY, 'secret');
  assert.throws(() => decryptSecret(randomBytes(32), blob));
  const bad = Buffer.from(blob);
  bad[bad.length - 1] ^= 1;
  assert.throws(() => decryptSecret(KEY, bad));
  assert.equal(decryptSecret(KEY, blob), 'secret');
});

test('a key that is not 32 bytes is refused', () => {
  assert.throws(() => encryptSecret(Buffer.alloc(16), 'x'));
  assert.throws(() => decryptSecret('k'.repeat(32), Buffer.alloc(40)));
});
