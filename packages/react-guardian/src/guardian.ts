import { redirect } from '@tanstack/react-router';

import { REDIRECT_PARAM } from './constants';
import { clearCode, getCode } from './session';
import { verifyCode } from './verify';

/**
 * Headless guard for TanStack Start applications.
 *
 * Verifies the access code stored in `sessionStorage` against the server-only
 * `BEMEDEV_CODE_ENV` environment variable. When the code is missing or invalid, the
 * guard clears the session and throws a redirect to the connexion page identified by
 * `to`, carrying the current URL in the `redirect` query parameter. When the code is
 * valid, the guard returns and the requested page renders.
 *
 * `sessionStorage` only exists in the browser, so the guard must run client-side. It
 * returns early during server rendering; protect server data with your own server
 * checks as well.
 *
 * ```tsx
 * export const Route = createFileRoute('/')({
 *   beforeLoad: () => reactGuardian('/connexion'),
 * });
 * ```
 *
 * @param to - Route or absolute URL of the connexion page used when the visitor is not
 *   connected.
 *
 * @throws A TanStack Router redirect to `to` when the access code is missing or
 *   invalid.
 */
export async function reactGuardian(to: string): Promise<void> {
  if (typeof window === 'undefined') return;

  const code = await getCode();
  const valid = !!code && (await verifyCode({ data: code }));

  if (valid) return;

  clearCode();

  const connexion = new URL(to, window.location.origin);
  if (!connexion.searchParams.has(REDIRECT_PARAM)) {
    connexion.searchParams.set(REDIRECT_PARAM, window.location.href);
  }

  throw redirect({ href: connexion.toString() });
}
