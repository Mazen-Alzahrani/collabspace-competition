import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const API_TARGET = 'https://collabspace.huma-volve.com';

export default defineConfig(({ mode }) => ({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
  resolve: { tsconfigPaths: true },
  // Compile-time switch: when false, the whole mock layer (msw included) is dropped from the bundle.
  define: {
    __MOCK__: JSON.stringify(loadEnv(mode, process.cwd(), 'VITE_')['VITE_MOCK'] === 'true'),
  },
  build: { sourcemap: 'hidden', target: 'es2022' },
  server: {
    port: 5173,
    // Same-origin API in dev: avoids CORS (see vercel.json for the production rewrite).
    proxy: { '/api': { target: API_TARGET, changeOrigin: true, secure: true } },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    env: { VITE_API_URL: 'http://localhost/api/v1' },
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/**/*.test.*'],
    },
  },
}));
