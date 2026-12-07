/* v8 ignore start -- @preserve */
import { webcrypto } from 'crypto';

import { vi } from 'vite-plus/test';

/**
 * Simulates the TanStack Start compiler so server functions run locally in tests.
 *
 * In a real application the Start Vite plugin extracts the handler into a server
 * module. Here, calling the server function simply executes the handler with the
 * provided data.
 */
vi.mock('@tanstack/react-start', () => {
  type Validator = (data: unknown) => unknown;
  type Handler = (context: { data: unknown }) => unknown;

  return {
    createServerFn: () => {
      let validate: Validator = data => data;

      const builder = {
        validator: (next: Validator) => {
          validate = next;
          return builder;
        },
        handler: (handler: Handler) => (options?: { data?: unknown }) =>
          handler({ data: validate(options?.data) }),
      };

      return builder;
    },
    createServerOnlyFn: (fn: unknown) => fn,
  };
});

/**
 * jsdom does not implement `crypto.subtle`, so the tests use Node's Web Crypto
 * implementation instead.
 */
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    enumerable: true,
    value: webcrypto,
  });
}
/* v8 ignore stop -- @preserve */
