/** Seals a string with AES-256-GCM. The key is a 32-byte Buffer. Returns IV (12) + auth tag (16) + ciphertext. */
export function encryptSecret(key: Buffer, secret: string): Buffer;
/** Opens a blob made by encryptSecret. Throws when the key is wrong or the blob was changed. */
export function decryptSecret(key: Buffer, blob: Buffer): string;
