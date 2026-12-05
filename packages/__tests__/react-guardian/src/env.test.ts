import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { readEnv } from '../../../react-guardian/src/env';

/** Name of a variable that does not exist in the test environment. */
const MISSING = 'BEMEDEV_MISSING_TEST_ENV';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('readEnv', () => {
  test('read the variable from process.env', () => {
    vi.stubEnv(MISSING, 'from-process');

    expect(readEnv(MISSING)).toBe('from-process');
  });

  test('fall back to import.meta.env when process.env is missing it', () => {
    const previous = process.env.MODE;
    delete process.env.MODE;

    try {
      expect(readEnv('MODE')).toBe('test');
    } finally {
      if (previous === undefined) delete process.env.MODE;
      else process.env.MODE = previous;
    }
  });

  test('return undefined when the variable is not defined', () => {
    expect(readEnv(MISSING)).toBeUndefined();
  });
});
