// Self-contained smoke test of the built static app. Never accepts an external target.
import { preview } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const assets = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map((x) => x[1]);
const files = [
  'index.html',
  ...assets,
  'favicon.svg',
  'works/pelican-svg-claude/cover.jpg',
  'works/heptagon-hype-opus/cover.jpg',
  'works/heptagon-hype-opus/index.html',
  'works/heptagon-hype-deepseek/index.html',
  'works/lab-pelican-bike/scene.svg',
];
const sizes = files.map((f) => fs.statSync(path.join(dist, f)).size);
const server = await preview({
  root,
  configFile: false,
  logLevel: 'error',
  preview: { host: '127.0.0.1', port: 0, open: false, strictPort: true },
});
try {
  const { port, address } = server.httpServer.address();
  assert.equal(address, '127.0.0.1');
  const origin = 'http://127.0.0.1:' + port + '/';
  for (const users of [10, 50, 100]) {
    const latencies = [],
      failures = [];
    const start = performance.now();
    await Promise.all(
      Array.from({ length: users }, async () => {
        for (const [index, file] of files.entries()) {
          const t = performance.now();
          try {
            const response = await fetch(origin + file, {
              redirect: 'error',
              signal: AbortSignal.timeout(12000),
            });
            assert.equal(response.status, 200);
            assert.equal((await response.arrayBuffer()).byteLength, sizes[index]);
            latencies.push(performance.now() - t);
          } catch (e) {
            failures.push([file, e.message]);
          }
        }
      })
    );
    latencies.sort((a, b) => a - b);
    const percentile = (q) => Math.round(latencies[Math.ceil(latencies.length * q) - 1] || 0);
    console.log(
      JSON.stringify({
        users,
        requested: users * files.length,
        ok: latencies.length,
        errors: failures.length,
        p50ms: percentile(0.5),
        p95ms: percentile(0.95),
        elapsedMs: Math.round(performance.now() - start),
      })
    );
    assert.equal(failures.length, 0, JSON.stringify(failures.slice(0, 3)));
  }
} finally {
  await server.close();
}
