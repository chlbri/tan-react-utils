import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: [
      'src/index.ts',
      'src/browser.ts',
      'src/connect.ts',
      'src/constants.ts',
      'src/crypto.ts',
      'src/disconnect.ts',
      'src/env.ts',
      'src/guardian.ts',
      'src/session.ts',
      'src/verify.ts',
    ],
    format: ['esm'],
    outDir: 'lib',
    sourcemap: true,
    dts: true,
    clean: true,
    fixedExtension: false,
    nodeProtocol: 'strip',
    platform: 'node',

    ignored: [
      'src/**/__tests__/**',
      'src/**/*.test.ts',
      'src/**/*.test-d.ts',
      'src/**/*.fixtures.ts',
      'src/**/fixtures.ts',
      'src/fixtures/**/*.ts',
    ],
  },

  run: {
    tasks: {
      pack: {
        command: 'vp pack',

        cache: {
          input: [
            'src/**',
            'package.json',
            'tsconfig.json',
            'vite.config.ts',
            '!**/*.gen.ts',
          ],
          output: ['lib/**'],
        },
      },
    },
  },
});
