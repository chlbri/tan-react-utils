import { defineProject } from 'vite-plus';

export default defineProject({
  resolve: { tsconfigPaths: true },

  test: {
    name: 'react-guardian',
    bail: 100,
    maxConcurrency: 100,
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'https://client.example.com/' } },
    setupFiles: ['./src/setup.ts'],
    env: { NODE_ENV: 'test' },
    globals: true,
  },
});
