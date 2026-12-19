'use strict';
// AES-256-GCM sealing of a secret string for storage at rest. Layout of the blob: 12-byte IV, 16-byte
// auth tag, ciphertext. Changing the layout orphans every stored ciphertext.
const { createCipheriv, createDecipheriv, randomBytes } = require('node:crypto');

const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;

function assertKey(key) {
  if (!Buffer.isBuffer(key) || key.length !== KEY_BYTES) throw new Error('secret-box key must be a 32-byte Buffer');
}

function encryptSecret(key, secret) {
  assertKey(key);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}

function decryptSecret(key, blob) {
  assertKey(key);
  const iv = blob.subarray(0, IV_BYTES);
  const tag = blob.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(blob.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]).toString('utf8');
}

module.exports = { encryptSecret, decryptSecret };
