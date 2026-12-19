# secret-box

A very small wrapper around AES-256-GCM for sealing a secret string before it is stored, and opening it again later. About 25 lines on top of `node:crypto`, with no dependencies. Node 20 or newer.

Use it for values you must be able to read back (an API secret, a webhook signing key). Do not use it for passwords you only need to check: hash those instead.

## Install

```sh
npm install github:krtuworks/secret-box
```

```js
const crypto = require('node:crypto');
const { encryptSecret, decryptSecret } = require('@krtuworks/secret-box');

const key = crypto.randomBytes(32);                 // keep this out of the database
const blob = encryptSecret(key, 'hunter2');         // Buffer, 35 bytes here
decryptSecret(key, blob);                           // 'hunter2'
```

Or copy `index.cjs` into your project. Type definitions are in `index.d.cts`.

| Function | What it does |
|---|---|
| `encryptSecret(key, secret)` | `key` is a 32-byte `Buffer`, `secret` a string. Returns a `Buffer`. Throws if the key is not a 32-byte `Buffer`. |
| `decryptSecret(key, blob)` | Returns the string. Throws when the key is wrong, the blob was changed, or it is too short to be one. |

## Format

```
12-byte IV | 16-byte authentication tag | ciphertext
```

Every call to `encryptSecret` uses a fresh random IV. The format has no version byte, so changing it would orphan every ciphertext you have stored. If you think you may need to change it, store a version next to the blob.

## What it does not do

- **Key handling.** Making, storing, rotating and separating keys is your job. A sensible rule is one key per service, never shared.
- **Associated data.** Nothing ties a blob to the row or column it came from, so a blob copied to another row still opens. If that matters, add the context yourself or use a library that supports associated data.
- **Auditing.** This is a thin wrapper over the platform's crypto. It has not been reviewed by a third party.

## Tests

```sh
npm test
```

## License

MIT. See [LICENSE](LICENSE).
