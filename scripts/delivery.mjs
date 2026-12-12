import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

// These particular exports embed exactly the same WASM binary. Do not rewrite unknown exports.
const clock = JSON.parse(readFileSync(new URL('../src/data/clock.json', import.meta.url)));
export const clockIds = clock.ids;
export const clockPath = clock.path;
export const clockHash = Buffer.from(clock.integrity.slice(7), 'base64').toString('hex');
assert.equal(clockPath, 'assets/clock-' + clockHash.slice(0, 20) + '.wasm');

function extractClockModule(root) {
  const helper = readFileSync(new URL('./clock-loader.js', import.meta.url), 'utf8').trim();
  const loader = '(yield (\n' + helper + ')("' + clockPath + '","' + clock.integrity + '"))';
  let shared;
  for (const id of clockIds) {
    const file = join(root, 'works', id, 'index.html');
    const html = readFileSync(file, 'utf8');
    const pattern = /module_or_path:\w+\.toByteArray\(\x60(AGFzbQ[A-Za-z0-9+/=]+)\x60\)\.buffer/;
    const match = pattern.exec(html);
    assert.ok(match, 'Check the embedded clock loader in ' + id);
    const bytes = Buffer.from(match[1], 'base64');
    assert.equal(createHash('sha256').update(bytes).digest('hex'), clockHash, id);
    if (!shared) {
      assert.ok(WebAssembly.validate(bytes));
      shared = bytes;
    }
    assert.ok(shared.equals(bytes));
    let page = html.replace(match[0], 'module_or_path:' + loader);
    // Keep the opaque iframe sandbox. Only the four approved exports fetch this local binary.
    if (page.includes('Content-Security-Policy')) {
      page = page.replace("default-src 'none';", "default-src 'none'; connect-src 'self';");
      if (!page.includes("'wasm-unsafe-eval'"))
        page = page.replace("script-src 'self'", "script-src 'self' 'wasm-unsafe-eval'");
      assert.ok(page.includes("connect-src 'self'") && page.includes("'wasm-unsafe-eval'"));
    }
    writeFileSync(file, page);
  }
  writeFileSync(join(root, clockPath), shared);
}

export function largeFiles(root) {
  const result = [clockPath];
  for (const folder of ['vendor', 'works']) {
    for (const name of readdirSync(join(root, folder), { recursive: true })) {
      if (!/\.(?:js|mjs|css|html|svg)$/i.test(name)) continue;
      const path = folder + '/' + name.replaceAll('\\', '/');
      const stat = statSync(join(root, path));
      if (stat.isFile() && stat.size >= 64 * 1024) result.push(path);
    }
  }
  return result;
}

// Vite has copied public/ by writeBundle time. Only modify the production copy.
export function prepareDelivery(root) {
  extractClockModule(root);
  const files = largeFiles(root);
  let raw = 0,
    br = 0;
  for (const name of files) {
    const target = join(root, name);
    const data = readFileSync(target);
    const compressed = brotliCompressSync(data, {
      params: { [constants.BROTLI_PARAM_QUALITY]: 8 },
    });
    writeFileSync(target + '.br', compressed);
    writeFileSync(target + '.gz', gzipSync(data, { level: 9 }));
    raw += data.length;
    br += compressed.length;
  }
  console.log('Precompressed', files.length, 'large resources:', raw, 'bytes to', br, 'Brotli bytes');
}
