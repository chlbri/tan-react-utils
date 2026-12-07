import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { readEnv, readEnvs } from '../../../react-guardian/src/env';

/** Name of a variable that does not exist in the test environment. */
const MISSING = 'BEMEDEV_MISSING_TEST_ENV';

/** Prefix used by the multiple-variable tests. */
const PREFIX = 'BEMEDEV_MULTI_TEST_ENV';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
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

describe('readEnvs', () => {
  test('read every variable sharing a prefix', () => {
    vi.stubEnv(`${PREFIX}_A`, 'first');
    vi.stubEnv(`${PREFIX}_B`, 'second');

    expect(readEnvs(PREFIX).sort()).toEqual(['first', 'second']);
  });

  test('ignore variables that do not share the prefix', () => {
    vi.stubEnv(`${PREFIX}_A`, 'first');
    vi.stubEnv('BEMEDEV_OTHER_TEST_ENV', 'other');

    expect(readEnvs(PREFIX)).toEqual(['first']);
  });

  test('ignore empty values', () => {
    vi.stubEnv(`${PREFIX}_EMPTY`, '');
    vi.stubEnv(`${PREFIX}_VALUE`, 'value');

    expect(readEnvs(PREFIX)).toEqual(['value']);
  });

  test('return each code only once', () => {
    vi.stubEnv(`${PREFIX}_A`, 'same');
    vi.stubEnv(`${PREFIX}_B`, 'same');

    expect(readEnvs(PREFIX)).toEqual(['same']);
  });

  test('prefer process.env over import.meta.env', () => {
    const name = `${PREFIX}_PRECEDENCE`;
    vi.stubEnv(name, 'from-vite');
    process.env[name] = 'from-process';

    expect(readEnvs(PREFIX)).toEqual(['from-process']);
  });

  test('return an empty array when nothing matches', () => {
    expect(readEnvs(PREFIX)).toEqual([]);
  });

  test('read import.meta.env when process.env is unavailable', () => {
    vi.stubGlobal('process', undefined);

    expect(readEnvs('MODE')).toEqual(['test']);
  });

  test('read from a later source when an earlier one is missing', () => {
    const name = `${PREFIX}_A`;
    const sources = [undefined, { [name]: 'first' }];

    expect(readEnvs(PREFIX, sources)).toEqual(['first']);
  });

  test('return an empty array when no source is available', () => {
    expect(readEnvs(PREFIX, [undefined, undefined])).toEqual([]);
  });
});
