import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative base ensures the same dist works on GitHub Pages subpaths, Cloudflare Pages, Vercel, or any Nginx folder.
  base: './',
  plugins: [react(), tailwindcss()],
});
