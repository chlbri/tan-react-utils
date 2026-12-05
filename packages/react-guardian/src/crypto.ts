import { ENCRYPTION_ALGORITHM, ENCRYPTION_SECRET, IV_LENGTH } from './constants';

/** Cached AES-GCM key derived from {@linkcode ENCRYPTION_SECRET}. */
let encryptionKey: Promise<CryptoKey> | undefined;

/**
 * Returns the Web Crypto implementation.
 *
 * @returns The Web Crypto implementation.
 *
 * @throws {Error} When Web Crypto is not available in the current context.
 */
function getCrypto(): Crypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error(
      '[react-guardian] Web Crypto is required to encrypt the session code.',
    );
  }

  return globalThis.crypto;
}

/**
 * Derives and caches the AES-GCM key used to encrypt the session code.
 *
 * @returns The AES-GCM key.
 */
function getEncryptionKey(): Promise<CryptoKey> {
  encryptionKey ??= (async () => {
    const secret = new TextEncoder().encode(ENCRYPTION_SECRET);
    const digest = await getCrypto().subtle.digest('SHA-256', secret);

    return getCrypto().subtle.importKey(
      'raw',
      digest,
      { name: ENCRYPTION_ALGORITHM },
      false,
      ['encrypt', 'decrypt'],
    );
  })();

  return encryptionKey;
}

/**
 * Encodes bytes as a Base64 string.
 *
 * @param bytes - Bytes to encode.
 *
 * @returns The Base64 encoded string.
 */
function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';

  for (const byte of bytes) binary += String.fromCharCode(byte);

  return btoa(binary);
}

/**
 * Decodes a Base64 string into bytes.
 *
 * @param value - Base64 encoded string.
 *
 * @returns The decoded bytes.
 */
function base64ToBytes(value: string): Uint8Array {
  return Uint8Array.from(atob(value), char => char.charCodeAt(0));
}

/**
 * Encrypts an access code with AES-GCM.
 *
 * @param code - Code to encrypt.
 *
 * @returns The Base64 encoded initialization vector followed by the encrypted code.
 */
export async function encryptCode(code: string): Promise<string> {
  const crypto = getCrypto();
  const key = await getEncryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encrypted = await crypto.subtle.encrypt(
    { name: ENCRYPTION_ALGORITHM, iv },
    key,
    new TextEncoder().encode(code),
  );

  const bytes = new Uint8Array(iv.length + encrypted.byteLength);
  bytes.set(iv);
  bytes.set(new Uint8Array(encrypted), iv.length);

  return bytesToBase64(bytes);
}

/**
 * Decrypts an access code encrypted by {@linkcode encryptCode}.
 *
 * @param value - Encrypted value read from `sessionStorage`.
 *
 * @returns The decrypted code, or `null` when the value cannot be decrypted.
 */
export async function decryptCode(value: string): Promise<string | null> {
  try {
    const crypto = getCrypto();
    const bytes = base64ToBytes(value);

    if (bytes.length <= IV_LENGTH) return null;

    const iv = bytes.slice(0, IV_LENGTH);
    const encrypted = bytes.slice(IV_LENGTH);
    const key = await getEncryptionKey();
    const decrypted = await crypto.subtle.decrypt(
      { name: ENCRYPTION_ALGORITHM, iv },
      key,
      encrypted,
    );

    return new TextDecoder().decode(decrypted);
  } catch {
    return null;
  }
}
