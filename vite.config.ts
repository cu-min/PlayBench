import { defineConfig, type Plugin } from 'vite';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { works } from './src/data/works.json';
import { prepareDelivery } from './scripts/delivery.mjs';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Emit hashed entry bundles first. Process large public assets after Vite copies them.
function compressBundles(): Plugin {
  return {
    name: 'playbench-precompress',
    apply: 'build',
    enforce: 'post',
    writeBundle({ dir }) {
      if (!dir) throw new Error('Expected a build directory');
      prepareDelivery(dir);
    },
    generateBundle(_, bundle) {
      for (const asset of Object.values(bundle)) {
        if (!/^assets\/.+[-\w]{8}\.(?:js|css)$/.test(asset.fileName)) continue;
        const input = asset.type === 'chunk' ? asset.code : asset.source;
        this.emitFile({
          type: 'asset',
          fileName: asset.fileName + '.br',
          source: brotliCompressSync(input),
        });
        this.emitFile({
          type: 'asset',
          fileName: asset.fileName + '.gz',
          source: gzipSync(input, { level: 9 }),
        });
      }
    },
  };
}

// Generate only during builds. Neither the host nor the visitor needs an image service.
function thumbnails(): Plugin {
  return {
    name: 'playbench-thumbnails',
    apply: 'build',
    async generateBundle() {
      const { default: sharp } = await import('sharp');
      // Keep peak memory bounded as the catalogue grows.
      for (let i = 0; i < works.length; i += 4) {
        await Promise.all(
          works.slice(i, i + 4).map(async ({ id, cover }) => {
            const source = await sharp(fileURLToPath(new URL('./public/' + cover, import.meta.url)))
              .resize(480, 270, { fit: 'cover', withoutEnlargement: true })
              .webp({ quality: 68 })
              .toBuffer();
            this.emitFile({ type: 'asset', fileName: 'previews/' + id + '.webp', source });
          })
        );
      }
    },
  };
}

export default defineConfig({
  // Relative base ensures the same dist works on GitHub Pages subpaths, Cloudflare Pages, Vercel, or any Nginx folder.
  base: './',
  // Exhibits under public/ have their own import maps, isolated from the host app.
  optimizeDeps: { entries: ['index.html'] },
  // Public assets are read from sandboxed frames with an opaque origin.
  preview: { headers: { 'Access-Control-Allow-Origin': '*' } },
  // Use the same lightweight React-compatible runtime for the gallery and direct links.
  resolve: {
    alias: [
      { find: /^react-dom\/client$/, replacement: 'preact/compat/client' },
      { find: /^react-dom$/, replacement: 'preact/compat' },
      { find: /^react$/, replacement: 'preact/compat' },
      { find: /^react\/(jsx(?:-dev)?-runtime)$/, replacement: 'preact/$1' },
    ],
  },
  build: { rollupOptions: { output: { manualChunks: { catalog: ['./src/data/works.json'] } } } },
  plugins: [react(), tailwindcss(), thumbnails(), compressBundles()],
});
