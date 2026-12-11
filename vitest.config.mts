import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/testing/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    server: {
      deps: {
        inline: ['next-intl'],
      },
    },
    env: {
      NEXT_PUBLIC_NODE_ENV: 'test',
      NEXT_PUBLIC_API_ENDPOINT_URL: 'http://localhost:5000',
      NEXT_PUBLIC_BACKEND_API_URL: 'http://localhost:5000',
      NEXT_PUBLIC_URL: 'http://localhost:3000',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.{test,spec}.{ts,tsx}',
        'src/**/*.d.ts',
        'src/components/ui/**',
        'src/messages/**',
        'src/testing/**',
        'src/types/**',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'next/server': 'next/server.js',
    },
  },
})
