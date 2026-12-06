import {
  CODE_ENV,
  CODE_PARAM,
  COOKIE_KEY,
  DEFAULT_REDIRECT,
  ENCRYPTION_ALGORITHM,
  ENCRYPTION_SECRET,
  IV_LENGTH,
  OPEN_CODE,
  REDIRECT_PARAM,
  SESSION_KEY,
} from '@bemedev/react-guardian/constants';
import { describe, expect, test } from 'vite-plus/test';

describe('constants', () => {
  test('expose the environment variable name', () => {
    expect(CODE_ENV).toBe('BEMEDEV_CODE_ENV');
  });

  test('expose the storage keys', () => {
    expect(SESSION_KEY).toBe('bemedev:react-guardian:code');
    expect(COOKIE_KEY).toBe('bemedev_react_guardian_code');
  });

  test('expose the query parameter names', () => {
    expect(CODE_PARAM).toBe('code');
    expect(REDIRECT_PARAM).toBe('redirect');
  });

  test('expose the open code and the default redirect', () => {
    expect(OPEN_CODE).toBe('bemedev:open');
    expect(DEFAULT_REDIRECT).toBe('/');
  });

  test('expose the encryption settings', () => {
    expect(ENCRYPTION_SECRET).toBe('bemedev:react-guardian:v1');
    expect(ENCRYPTION_ALGORITHM).toBe('AES-GCM');
    expect(IV_LENGTH).toBe(12);
  });
});
