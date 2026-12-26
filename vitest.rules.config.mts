import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['firebase/**/*.spec.ts'],
    environment: 'node',
    setupFiles: ['firebase/rules-matchers.ts'],
    fileParallelism: false,
    testTimeout: 15000,
  },
});
