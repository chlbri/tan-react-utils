import * as guardian from '@bemedev/react-guardian';
import { describe, expect, test } from 'vite-plus/test';

describe('public exports', () => {
  test('expose every documented function', () => {
    const expected = [
      'clearCode',
      'connect',
      'disconnect',
      'getCode',
      'isConnected',
      'reactGuardian',
      'setCode',
    ] as const;

    for (const name of expected) {
      expect(guardian[name]).toBeTypeOf('function');
    }
  });

  test('expose no unexpected runtime export', () => {
    expect(Object.keys(guardian).sort()).toEqual([
      'clearCode',
      'connect',
      'disconnect',
      'getCode',
      'isConnected',
      'reactGuardian',
      'setCode',
    ]);
  });

  test('expose the expanded connect helpers', () => {
    expect(guardian.connect.withPassword).toBeTypeOf('function');
    expect(guardian.connect.seamless).toBeTypeOf('function');
  });
});
