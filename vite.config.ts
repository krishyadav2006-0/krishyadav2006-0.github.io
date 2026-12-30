import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The projects that have a page of their own, next to the portfolio.
const pages = ['smart-dustbin', 'lifi', 'rain-detection', 'attendance', 'fir-windows', 'defect-tracker', 'url-shortener', 'posting-server'].map(name => `projects/${name}/index.html`);

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022', chunkSizeWarningLimit: 700, rollupOptions: { input: ['index.html', ...pages] },
    assetsInlineLimit: file => (file.endsWith('.wasm') || file.endsWith('.svg') ? false : undefined),
  },
});
