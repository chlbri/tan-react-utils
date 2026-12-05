import { getSessionStorage } from './browser';
import { SESSION_KEY } from './constants';
import { decryptCode, encryptCode } from './crypto';

/**
 * Returns the access code stored in `sessionStorage`.
 *
 * The stored value is AES-GCM encrypted; it is decrypted before being returned.
 *
 * @returns The decrypted code, or `null` when the visitor is not connected, session
 *   storage is not available, or the stored value cannot be decrypted.
 */
export async function getCode(): Promise<string | null> {
  const storage = getSessionStorage();
  const stored = storage?.getItem(SESSION_KEY);

  if (!stored) return null;

  const code = await decryptCode(stored);

  if (code === null) storage?.removeItem(SESSION_KEY);

  return code;
}

/**
 * Tells whether an access code is stored in `sessionStorage`.
 *
 * This is a client-side check. It does not verify the code on the server; use
 * `reactGuardian` for the full verification.
 *
 * @returns `true` when a code is stored, `false` otherwise.
 */
export async function isConnected(): Promise<boolean> {
  return (await getCode()) !== null;
}

/**
 * Stores an access code in `sessionStorage`.
 *
 * The code is encrypted with AES-GCM before being persisted.
 *
 * @param code - Code to persist for the current browser session.
 */
export async function setCode(code: string): Promise<void> {
  const storage = getSessionStorage();

  if (!storage) return;

  storage.setItem(SESSION_KEY, await encryptCode(code));
}

/**
 * Removes the access code from `sessionStorage`.
 */
export function clearCode(): void {
  getSessionStorage()?.removeItem(SESSION_KEY);
}
