import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const resolvePackagePath = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '#platform/server/asyncStorage': resolvePackagePath(
        './src/mocks/asyncStorage.ts',
      ),
      '#platform/server/connection': resolvePackagePath(
        './src/mocks/connection.ts',
      ),
      '#platform/server/fs': resolvePackagePath('./src/mocks/fs.ts'),
      '#platform': resolvePackagePath('../loot-core/src/platform'),
      '#server': resolvePackagePath('../loot-core/src/server'),
      '#shared': resolvePackagePath('../loot-core/src/shared'),
      '#types': resolvePackagePath('../loot-core/src/types'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    testTimeout: 10000,
  },
});
