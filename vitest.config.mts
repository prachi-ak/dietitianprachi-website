import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Far from UK time, so any code that forgets to use UK time fails a test
process.env.TZ = 'America/Los_Angeles';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@':           path('./src'),
      'server-only': path('./tests/helpers/empty.ts'), // only meaningful inside Next.js
    },
  },
  test: {
    include:      ['tests/**/*.test.ts'],
    setupFiles:   ['tests/helpers/setup.ts'],
    restoreMocks: true,
    unstubEnvs:   true,
  },
});
