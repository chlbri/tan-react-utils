import { verifyCode } from '@bemedev/react-guardian/verify';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { ENV_NAME, SECRET } from './test-utils';

afterEach(vi.unstubAllEnvs);

describe('verifyCode', () => {
  test('accept every code when no code is configured', async () => {
    vi.stubEnv(ENV_NAME, undefined);

    await expect(verifyCode({ data: 'anything' })).resolves.toBe(true);
  });

  test('accept every code when the code is empty', async () => {
    vi.stubEnv(ENV_NAME, '');

    await expect(verifyCode({ data: 'anything' })).resolves.toBe(true);
  });

  test('accept the configured code', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    await expect(verifyCode({ data: SECRET })).resolves.toBe(true);
  });

  test('reject a different code', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    await expect(verifyCode({ data: 'wrong' })).resolves.toBe(false);
  });

  test('accept any of the configured codes', async () => {
    vi.stubEnv(`${ENV_NAME}_A`, SECRET);
    vi.stubEnv(`${ENV_NAME}_B`, 'second-code');

    await expect(verifyCode({ data: SECRET })).resolves.toBe(true);
    await expect(verifyCode({ data: 'second-code' })).resolves.toBe(true);
    await expect(verifyCode({ data: 'wrong' })).resolves.toBe(false);
  });

  test('ignore empty variables when another code is configured', async () => {
    vi.stubEnv(ENV_NAME, '');
    vi.stubEnv(`${ENV_NAME}_B`, SECRET);

    await expect(verifyCode({ data: SECRET })).resolves.toBe(true);
    await expect(verifyCode({ data: 'wrong' })).resolves.toBe(false);
  });
});
