/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        // React + GSAP load up front; three.js and the R3F stack stay in a
        // separate chunk that only downloads when a 3D scene is near the viewport.
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: 'state',
              test: /node_modules[\\/](zustand|use-sync-external-store)[\\/]/,
              priority: 25,
            },
            { name: 'gsap', test: /node_modules[\\/]gsap[\\/]/, priority: 20 },
            {
              name: 'three',
              test: /node_modules[\\/](three|three-stdlib|@react-three|@monogrid|camera-controls|maath|troika-[^/\\]+|meshline|stats-gl|suspend-react|its-fine|zustand[\\/]traditional)/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.ts?(x)'],
    setupFiles: ['tests/unit/setup.ts'],
  },
});
