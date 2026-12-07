import { CODE_PARAM, REDIRECT_PARAM } from './constants';

/**
 * Options accepted when the access code is persisted in `document.cookie`.
 *
 * Every attribute supported by `document.cookie` is exposed. `httpOnly` cannot be
 * enforced by client-side JavaScript, but it is serialized so the same options can be
 * reused by a server that sets the cookie.
 */
export type CookieOptions = {
  /** Expiration date of the cookie. */
  expires?: Date;

  /** Maximum lifetime of the cookie, in seconds. */
  maxAge?: number;

  /** Domain the cookie belongs to. */
  domain?: string;

  /** Path the cookie belongs to. Defaults to `/`. */
  path?: string;

  /** Send the cookie over HTTPS only. */
  secure?: boolean;

  /** Prevent client-side JavaScript from reading the cookie. */
  httpOnly?: boolean;

  /** Same-site policy of the cookie. */
  sameSite?: 'strict' | 'lax' | 'none';

  /** Priority hint used by browsers that support it. */
  priority?: 'low' | 'medium' | 'high';

  /** Store the cookie in a partitioned (CHIPS) storage. */
  partitioned?: boolean;

  /** Encodes the cookie value. Defaults to `encodeURIComponent`. */
  encode?: (value: string) => string;

  /** Decodes the cookie value. Defaults to `decodeURIComponent`. */
  decode?: (value: string) => string;
};

/**
 * Returns the browser session storage, when available.
 *
 * @returns The session storage, or `undefined` during server rendering.
 */
export function getSessionStorage(): Storage | undefined {
  if (typeof window === 'undefined') return undefined;

  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

/**
 * Returns the browser document, when available.
 *
 * @returns The document, or `undefined` during server rendering.
 */
export function getDocument(): Document | undefined {
  if (typeof window === 'undefined') return undefined;

  return window.document;
}

/**
 * Returns the current browser URL, when available.
 *
 * @returns The current URL, or `undefined` during server rendering.
 */
export function getCurrentUrl(): URL | undefined {
  if (typeof window === 'undefined') return undefined;

  return new URL(window.location.href);
}

/**
 * Default navigation implementation.
 *
 * Uses `window.location.replace` so a successful connection does not leave the
 * connexion page in the browser history.
 *
 * @param href - Absolute or relative URL to open.
 */
export function defaultNavigate(href: string): void {
  if (typeof window !== 'undefined') window.location.replace(href);
}

/**
 * Reads the code from the `code` query parameter of the current URL.
 *
 * @returns The code, or `undefined` when it is not present.
 */
export function readUrlCode(): string | undefined {
  return getCurrentUrl()?.searchParams.get(CODE_PARAM) ?? undefined;
}

/**
 * Reads the page to open from the `redirect` query parameter of the current URL.
 *
 * @returns The requested page, or `undefined` when it is not present.
 */
export function readUrlRedirect(): string | undefined {
  return getCurrentUrl()?.searchParams.get(REDIRECT_PARAM) ?? undefined;
}

/**
 * Reads a raw cookie value from `document.cookie`.
 *
 * @param name - Name of the cookie to read.
 *
 * @returns The raw cookie value, or `undefined` when the cookie is missing or during
 *   server rendering.
 */
export function readCookie(name: string): string | undefined {
  const document = getDocument();
  if (!document) return undefined;

  const prefix = `${name}=`;

  for (const part of document.cookie.split(';')) {
    const entry = part.trim();
    if (entry.startsWith(prefix)) return entry.slice(prefix.length);
  }

  return undefined;
}

/**
 * Serializes the cookie attributes accepted by type {@linkcode CookieOptions}.
 *
 * @param options - Cookie attributes.
 *
 * @returns The serialized attributes, separated by `; `.
 */
export function serializeCookieOptions(options: CookieOptions = {}): string {
  const parts = [`Path=${options.path ?? '/'}`];

  if (options.domain !== undefined) parts.push(`Domain=${options.domain}`);

  if (options.expires !== undefined) {
    parts.push(`Expires=${options.expires.toUTCString()}`);
  }

  if (options.maxAge !== undefined) {
    parts.push(`Max-Age=${Math.floor(options.maxAge)}`);
  }

  if (options.secure) parts.push('Secure');
  if (options.httpOnly) parts.push('HttpOnly');

  if (options.sameSite !== undefined) {
    const sameSite = options.sameSite;
    parts.push(`SameSite=${sameSite[0].toUpperCase()}${sameSite.slice(1)}`);
  }

  if (options.priority !== undefined) {
    const priority = options.priority;
    parts.push(`Priority=${priority[0].toUpperCase()}${priority.slice(1)}`);
  }

  if (options.partitioned) parts.push('Partitioned');
  return parts.join('; ');
}

/**
 * Writes a cookie through `document.cookie`.
 *
 * @param name - Name of the cookie.
 * @param value - Already encoded value of the cookie.
 * @param options - Cookie attributes.
 */
export function writeCookie(
  name: string,
  value: string,
  options: CookieOptions = {},
): void {
  const document = getDocument();
  if (!document) return;

  document.cookie = `${name}=${value}; ${serializeCookieOptions(options)}`;
}

/**
 * Removes a cookie by expiring it immediately.
 *
 * @param name - Name of the cookie.
 * @param options - Cookie attributes used to locate the cookie.
 */
export function removeCookie(name: string, options: CookieOptions = {}): void {
  writeCookie(name, '', { ...options, expires: new Date(0), maxAge: 0 });
}
