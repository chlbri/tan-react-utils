import * as guardian from '@bemedev/react-guardian';
import manifest from '@bemedev/react-guardian/package.json';
import { describe, expect, test } from 'vite-plus/test';

describe('public exports', () => {
  test('expose createGuardian as the only runtime export', () => {
    expect(Object.keys(guardian)).toEqual(['createGuardian']);
    expect(guardian.createGuardian).toBeTypeOf('function');
  });

  test('publish the module subpaths', () => {
    expect(Object.keys(manifest.exports).sort()).toEqual([
      '.',
      './browser',
      './constants',
      './crypto',
      './env',
      './guardian',
      './package.json',
      './session',
      './types',
      './verify',
    ]);
  });
});
