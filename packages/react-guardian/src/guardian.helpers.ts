import { resolvePath } from '@tanstack/react-router';

import type { CookieOptions } from './browser';
import type { CryptoOptions } from './crypto';

/**
 * Options accepted by {@linkcode createGuardian} and the constructor of the class
 * {@linkcode Guardian}.
 *
 * Cookie attributes and custom codecs are merged into a single object. Custom
 * codecs must provide both `encrypt` and `decrypt`.
 */
export type GuardianOptions = CookieOptions | (CookieOptions & CryptoOptions);

/** Cookie attributes used to detect the cookie storage backend. */
const COOKIE_KEYS = [
  'expires',
  'maxAge',
  'domain',
  'path',
  'secure',
  'httpOnly',
  'sameSite',
  'priority',
  'partitioned',
  'encode',
  'decode',
] as const satisfies readonly (keyof CookieOptions)[];

/**
 * Tells whether at least one cookie attribute is defined.
 *
 * @param options - Merged guardian options.
 *
 * @returns `true` when the cookie storage backend should be used.
 */
export const hasCookieOptions = (options: GuardianOptions): boolean => {
  return COOKIE_KEYS.some(key => options[key] !== undefined);
};

/**
 * Extracts the custom codecs from the merged options.
 *
 * @param options - Merged guardian options.
 *
 * @returns The custom codecs, or `undefined` when none are provided.
 */
export const getCryptoOptions = (
  options: GuardianOptions,
): CryptoOptions | undefined => {
  const candidate = options as Partial<CryptoOptions>;

  if (
    typeof candidate.encrypt === 'function' &&
    typeof candidate.decrypt === 'function'
  ) {
    return candidate as CryptoOptions;
  }

  return undefined;
};

/**
 * Resolves a page against a route.
 *
 * @param options - Route options carrying the page and its base route.
 *
 * @returns The resolved page, or `undefined` when no page was provided.
 */
export const resolveTarget = (options: {
  from?: unknown;
  to?: unknown;
}): string | undefined => {
  const { from, to } = options;
  if (to === undefined) return undefined;
  if (from === undefined) return String(to);
  return resolvePath(String(from), String(to), 'preserve');
};
