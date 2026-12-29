import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // 既定の forks より起動が速い。テストファイルごとの分離は変わらない
    pool: 'threads',
    include: ['src/**/*.test.ts'],
  },
});
