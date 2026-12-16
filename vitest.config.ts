import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: ['shared', 'backend', 'frontend'],
    coverage: {
      provider: 'v8',
      include: ['*/src/**/*.{ts,tsx}'],
      exclude: [
        '**/*.test.{ts,tsx}',
        '**/test/**',
        'frontend/src/main.tsx',
        'backend/src/index.ts',
      ],
    },
  },
})
