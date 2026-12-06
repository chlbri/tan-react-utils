import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite-plus';

export default defineConfig(({ mode }) => {
  /**
   * The Start, Tailwind and Nitro plugins are not needed by the unit tests and
   * transform server functions into network calls, so they are skipped while
   * testing.
   */
  const testing = mode === 'test';

  return {
    server: { port: 3000 },
    resolve: { tsconfigPaths: true },
    optimizeDeps: { exclude: ['@bemedev/react-guardian'] },
    plugins: [
      ...(testing ? [] : [tailwindcss(), tanstackStart({ srcDirectory: 'src' })]),
      viteReact(),
      // Nitro's plugins are typed against their own Vite copy. Casting avoids
      // TS2321 from comparing the duplicate Vite type identities.
      ...(testing ? [] : [nitro() as never]),
    ],

    test: {
      name: 'tan-react',
      environment: 'jsdom',
      environmentOptions: { jsdom: { url: 'https://tan-react.example.com/' } },
      setupFiles: ['./src/setup.ts'],
      env: { NODE_ENV: 'test' },
      globals: true,
      exclude: ['**/*.test.ts'],
    },
  };
});
