import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: [
      'src/index.ts',
      'src/browser.ts',
      'src/constants.ts',
      'src/crypto.ts',
      'src/env.ts',
      'src/guardian.ts',
      'src/session.ts',
      'src/types.ts',
      'src/verify.ts',
    ],
    format: ['esm'],
    outDir: 'lib',
    sourcemap: true,
    dts: true,
    clean: true,
    deps: {
      // Keep TanStack types external in declaration files. Without this, the
      // dts bundler inlines the whole TanStack Start/Router type graph into
      // verify.d.ts (~150 KB) to describe a single exported function.
      neverBundle: ['@tanstack/react-start', '@tanstack/react-router'],
      dts: { neverBundle: ['@tanstack/react-start', '@tanstack/react-router'] },
    },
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
