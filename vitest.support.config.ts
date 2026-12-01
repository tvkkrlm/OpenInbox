import { defineConfig } from 'vitest/config';

// These tests exercise the Cloudflare API client through fetch fakes and do not need workerd or D1.
// Keeping them in Node avoids starting Miniflare for a small, deterministic routing contract suite.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/unit/support-only-routing.test.ts'],
    fileParallelism: false,
    maxWorkers: 1,
    minWorkers: 1,
    testTimeout: 30_000,
  },
});
