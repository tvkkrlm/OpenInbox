import { defineConfig } from 'vitest/config';

// These tests exercise the Cloudflare API client through fetch fakes and do not need workerd or D1.
// Keep this small contract suite in one Node thread to avoid forking the full workerd test runtime.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/unit/support-only-routing.test.ts'],
    pool: 'threads',
    fileParallelism: false,
    maxWorkers: 1,
    minWorkers: 1,
    testTimeout: 30_000,
  },
});
