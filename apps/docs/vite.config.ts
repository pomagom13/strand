import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  // Relative base keeps the build portable: it works at a domain root, on a
  // GitHub Pages project path, or opened from a folder.
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@strand/react': here('../../packages/react/src/index.ts'),
      '@strand/tokens/tokens.css': here('../../packages/tokens/dist/tokens.css'),
      '@strand/tokens': here('../../packages/tokens/dist/index.js'),
    },
  },
  build: {
    outDir: 'dist',
    target: 'es2022',
  },
});
