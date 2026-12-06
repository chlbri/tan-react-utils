import { decryptCode, encryptCode, getCodec } from '@bemedev/react-guardian/crypto';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

/** Encodes bytes the same way the library does, to craft invalid payloads. */
function bytesToBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

/** Decodes a Base64 string produced by {@linkcode encryptCode}. */
function base64ToBytes(value: string): Uint8Array {
  return Uint8Array.from(atob(value), char => char.charCodeAt(0));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('encryptCode', () => {
  test('encrypt a code that decryptCode can read back', async () => {
    const encrypted = await encryptCode('secret-code');

    expect(encrypted).not.toBe('secret-code');
    await expect(decryptCode(encrypted)).resolves.toBe('secret-code');
  });

  test('use a fresh initialization vector for every call', async () => {
    const first = await encryptCode('secret-code');
    const second = await encryptCode('secret-code');

    expect(first).not.toBe(second);
    await expect(decryptCode(first)).resolves.toBe('secret-code');
    await expect(decryptCode(second)).resolves.toBe('secret-code');
  });

  test('throw when Web Crypto is not available', async () => {
    vi.stubGlobal('crypto', {});

    await expect(encryptCode('secret-code')).rejects.toThrow(
      '[react-guardian] Web Crypto is required to encrypt the session code.',
    );
  });
});

describe('getCodec', () => {
  test('fall back to the AES-GCM implementation', async () => {
    const codec = getCodec();
    const encrypted = await codec.encrypt('secret-code');

    await expect(codec.decrypt(encrypted)).resolves.toBe('secret-code');
  });

  test('use custom synchronous codecs', async () => {
    const codec = getCodec({
      encrypt: code => `custom:${code}`,
      decrypt: value => value.replace('custom:', ''),
    });

    await expect(codec.encrypt('secret-code')).resolves.toBe('custom:secret-code');
    await expect(codec.decrypt('custom:secret-code')).resolves.toBe('secret-code');
  });
});

describe('decryptCode', () => {
  test('return null for a value shorter than the initialization vector', async () => {
    const payload = bytesToBase64(new Uint8Array(12));

    await expect(decryptCode(payload)).resolves.toBeNull();
  });

  test('return null for an invalid Base64 value', async () => {
    await expect(decryptCode('%%% not base64 %%%')).resolves.toBeNull();
  });

  test('return null when the ciphertext was tampered with', async () => {
    const encrypted = await encryptCode('secret-code');
    const bytes = base64ToBytes(encrypted);
    bytes[bytes.length - 1] ^= 0xff;

    await expect(decryptCode(bytesToBase64(bytes))).resolves.toBeNull();
  });

  test('return null when Web Crypto is not available', async () => {
    vi.stubGlobal('crypto', {});

    await expect(decryptCode('payload')).resolves.toBeNull();
  });
});
