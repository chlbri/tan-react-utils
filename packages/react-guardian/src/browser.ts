import { CODE_PARAM, REDIRECT_PARAM } from './constants';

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
