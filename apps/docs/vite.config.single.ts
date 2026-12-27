import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * Single-file build for hosts that only accept one uploaded file.
 * Everything (JS, CSS, fonts) is inlined into index.html.
 */
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile({ removeViteModuleLoader: true })],
  resolve: {
    alias: {
      '@strand/react': here('../../packages/react/src/index.ts'),
      '@strand/tokens/tokens.css': here('../../packages/tokens/dist/tokens.css'),
      '@strand/tokens': here('../../packages/tokens/dist/index.js'),
    },
  },
  build: {
    outDir: 'dist-single',
    target: 'es2022',
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
