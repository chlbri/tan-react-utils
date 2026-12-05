import { describe, expect, test } from 'vite-plus/test';

/** Module loaders keyed by their public subpath. */
const SUBPATHS = {
  browser: () => import('@bemedev/react-guardian/browser'),
  connect: () => import('@bemedev/react-guardian/connect'),
  constants: () => import('@bemedev/react-guardian/constants'),
  crypto: () => import('@bemedev/react-guardian/crypto'),
  disconnect: () => import('@bemedev/react-guardian/disconnect'),
  env: () => import('@bemedev/react-guardian/env'),
  guardian: () => import('@bemedev/react-guardian/guardian'),
  index: () => import('@bemedev/react-guardian/index'),
  session: () => import('@bemedev/react-guardian/session'),
  verify: () => import('@bemedev/react-guardian/verify'),
} as const;

const EXPECTED: Record<keyof typeof SUBPATHS, string> = {
  browser: 'readUrlCode',
  connect: 'connect',
  constants: 'SESSION_KEY',
  crypto: 'encryptCode',
  disconnect: 'disconnect',
  env: 'readEnv',
  guardian: 'reactGuardian',
  index: 'reactGuardian',
  session: 'getCode',
  verify: 'verifyCode',
};

describe('subpath exports', () => {
  for (const subpath of Object.keys(SUBPATHS) as (keyof typeof SUBPATHS)[]) {
    test(`resolve the ${subpath} subpath`, async () => {
      const module = await SUBPATHS[subpath]();

      expect(module).toHaveProperty(EXPECTED[subpath]);
    });
  }
});
