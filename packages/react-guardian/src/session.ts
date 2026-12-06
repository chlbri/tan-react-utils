import {
  type CookieOptions,
  getSessionStorage,
  readCookie,
  removeCookie,
  writeCookie,
} from './browser';
import { COOKIE_KEY, SESSION_KEY } from './constants';
import { type CryptoOptions, getCodec } from './crypto';

/**
 * Storage backend used to persist the access code.
 *
 * - `session` stores the encrypted code in `sessionStorage`.
 * - `cookie` stores the encrypted code in `document.cookie`.
 */
export type GuardianStorage = 'session' | 'cookie';

/**
 * Low-level access code store shared by every guardian method.
 */
export type CodeStore = {
  /** Reads and decrypts the stored code. */
  read: () => Promise<string | null>;

  /** Encrypts and persists a code. */
  write: (code: string) => Promise<void>;

  /** Removes the stored code. */
  remove: () => void;
};

/**
 * Creates a store backed by `sessionStorage`.
 *
 * @param options - Custom encrypt and decrypt codecs.
 *
 * @returns The session storage code store.
 */
function createSessionStore(options?: CryptoOptions): CodeStore {
  const { decrypt, encrypt } = getCodec(options);

  return {
    async read() {
      const storage = getSessionStorage();
      const stored = storage?.getItem(SESSION_KEY);

      if (!stored) return null;

      const code = await decrypt(stored);

      if (code === null) storage?.removeItem(SESSION_KEY);

      return code;
    },

    async write(code) {
      const storage = getSessionStorage();

      if (!storage) return;

      storage.setItem(SESSION_KEY, await encrypt(code));
    },

    remove() {
      getSessionStorage()?.removeItem(SESSION_KEY);
    },
  };
}

/**
 * Creates a store backed by `document.cookie`.
 *
 * @param options - Cookie attributes and value codecs.
 * @param crypto - Custom encrypt and decrypt codecs.
 *
 * @returns The cookie code store.
 */
function createCookieStore(
  options: CookieOptions = {},
  crypto?: CryptoOptions,
): CodeStore {
  const encode = options.encode ?? encodeURIComponent;
  const decode = options.decode ?? decodeURIComponent;
  const { decrypt, encrypt } = getCodec(crypto);

  return {
    async read() {
      const stored = readCookie(COOKIE_KEY);

      if (stored === undefined) return null;

      let decoded: string;

      try {
        decoded = decode(stored);
      } catch {
        removeCookie(COOKIE_KEY, options);
        return null;
      }

      const code = await decrypt(decoded);

      if (code === null) removeCookie(COOKIE_KEY, options);

      return code;
    },

    async write(code) {
      writeCookie(COOKIE_KEY, encode(await encrypt(code)), options);
    },

    remove() {
      removeCookie(COOKIE_KEY, options);
    },
  };
}

/**
 * Creates the code store matching the requested storage backend.
 *
 * @param method - Storage backend to use.
 * @param options - Cookie attributes, only used by the `cookie` backend.
 * @param crypto - Custom encrypt and decrypt codecs.
 *
 * @returns The code store.
 */
export function createCodeStore(
  method: GuardianStorage,
  options: CookieOptions = {},
  crypto?: CryptoOptions,
): CodeStore {
  if (method === 'cookie') return createCookieStore(options, crypto);

  return createSessionStore(crypto);
}
