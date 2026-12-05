import { createServerFn } from '@tanstack/react-start';

import { CODE_ENV } from './constants';
import { readEnv } from './env';

/**
 * Callable signature of the server function returned by {@linkcode verifyCode}.
 */
export type VerifyCode = (options: { data: string }) => Promise<boolean>;

/**
 * Verifies an access code on the server.
 *
 * The expected code is read from the server-only `BEMEDEV_CODE_ENV` environment
 * variable. When that variable is empty or missing, the website is considered open and
 * every code is accepted.
 *
 * This server function must be transformed by the TanStack Start Vite plugin. When the
 * library is consumed from `node_modules`, add it to `optimizeDeps.exclude` so the
 * development server also transforms it.
 */
export const verifyCode: VerifyCode = createServerFn({ method: 'POST' })
  .validator((code: string) => code)
  .handler(async ({ data }) => {
    const expected = readEnv(CODE_ENV);

    if (!expected) return true;

    return data === expected;
  });
