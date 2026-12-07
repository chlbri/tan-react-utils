import { createServerFn, createServerOnlyFn } from '@tanstack/react-start';

import { CODE_ENV } from './constants';
import { readEnvs } from './env';

/**
 * Callable signature of the server function returned by {@linkcode verifyCode}.
 */
export type VerifyCode = (options: { data: string }) => Promise<boolean>;

/**
 * Verifies an access code on the server.
 *
 * The expected codes are read from every server-only `BEMEDEV_CODE_ENV*` environment
 * variable. When none is configured, or when every configured value is empty, the
 * website is considered open and every code is accepted. A code is valid when it
 * matches any configured value.
 *
 * This server function must be transformed by the TanStack Start Vite plugin. When the
 * library is consumed from `node_modules`, add it to `optimizeDeps.exclude` so the
 * development server also transforms it.
 */
const verifyCodeOnServer = createServerOnlyFn((code: string): boolean => {
  const expected = readEnvs(CODE_ENV);

  if (expected.length === 0) return true;

  return expected.includes(code);
});

export const verifyCode: VerifyCode = createServerFn({ method: 'POST' })
  .validator((code: string) => code)
  .handler(async ({ data }) => verifyCodeOnServer(data));
