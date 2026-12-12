import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { brotliDecompressSync, gunzipSync, gzipSync } from 'node:zlib';

const ROOT = path.resolve(import.meta.dirname, '..');
const VALID_CATEGORIES = new Set(['classics', '3d', 'physics', 'games', 'ui', 'wildcards']);

/**
 * Case-exact regular file check (catches Windows case mismatches that break Linux/Cloudflare/GitHub Pages).
 */
function assertCaseExactFile(baseDir, relPath) {
  assert.ok(typeof relPath === 'string' && relPath.length > 0, 'asset path must be non-empty string');
  assert.ok(!/^https?:\/\//i.test(relPath), `asset path must be local relative path: ${relPath}`);
  assert.ok(!relPath.startsWith('/'), `asset path must not start with "/": ${relPath}`);
  assert.ok(!relPath.includes('\\'), `asset path must use "/" separators: ${relPath}`);
  assert.ok(!relPath.split('/').includes('..'), `asset path must not traverse "..": ${relPath}`);
  assert.ok(relPath.startsWith('works/'), `asset path must live under works/: ${relPath}`);

  let current = baseDir;
  for (const segment of relPath.split('/')) {
    const entries = fs.readdirSync(current);
    assert.ok(
      entries.includes(segment),
      `case-exact path segment "${segment}" missing under ${current}`
    );
    current = path.join(current, segment);
  }
  assert.ok(fs.statSync(current).isFile(), `expected regular file, got non-file: ${current}`);
}

test('works.json manifest integrity & strict public asset checks', async () => {
  const utils = await import('../src/utils.ts');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/works.json'), 'utf8'));
  assert.equal(manifest.version, 1);
  assert.ok(
    Array.isArray(manifest.works) && manifest.works.length >= 1,
    'manifest.works must be non-empty'
  );

  const ids = new Set();
  for (const w of manifest.works) {
    assert.ok(
      w.id && typeof w.id === 'string' && w.id === w.id.trim() && !w.id.includes('/'),
      `invalid work.id: "${w.id}"`
    );
    assert.ok(!ids.has(w.id), `duplicate work.id: ${w.id}`);
    ids.add(w.id);

    // Every manifest ID must survive hash route round-trip unchanged
    assert.deepEqual(utils.parseRouteFromHash(utils.buildWorkHash(w.id)), {
      kind: 'work',
      id: w.id,
    });

    assert.ok(typeof w.title?.zh === 'string' && w.title.zh.trim(), `work ${w.id} missing zh title`);
    assert.ok(typeof w.title?.en === 'string' && w.title.en.trim(), `work ${w.id} missing en title`);
    assert.ok(VALID_CATEGORIES.has(w.category), `invalid category: ${w.category}`);
    assert.match(String(w.addedAt), /^\d{4}-\d{2}-\d{2}$/, `addedAt must be YYYY-MM-DD: ${w.addedAt}`);

    for (const optKey of ['topic', 'vendor', 'model', 'author', 'authorUrl']) {
      if (w[optKey] !== undefined) {
        assert.equal(typeof w[optKey], 'string', `${optKey} must be string when present`);
      }
    }
    if (w.authorUrl !== undefined) {
      assert.match(w.authorUrl, /^https?:\/\//i, `authorUrl must be http(s) URL: ${w.authorUrl}`);
    }
    assert.ok(!Object.hasOwn(w, 'studio') && !Object.hasOwn(w, 'featured'), w.id);

    assertCaseExactFile(path.join(ROOT, 'public'), w.entry);
    const entry = fs.readFileSync(path.join(ROOT, 'public', w.entry), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    assert.doesNotMatch(
      entry,
      /<(?:script|iframe|img|source|audio|video)\b[^>]*?\s(?:src|poster)\s*=\s*["']?\s*(?:https?:)?\/\//i,
      'Remote startup dependency in ' + w.id
    );
    for (const map of entry.matchAll(/<script\b[^>]*type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/gi))
      assert.doesNotMatch(map[1], /["'](?:https?:)?\/\//i, w.id);
    assertCaseExactFile(path.join(ROOT, 'public'), w.cover);

    // Verify production resolveAssetUrl stays inside root & subpath deployments
    for (const rel of [w.entry, w.cover]) {
      const resolvedRel = utils.resolveAssetUrl(rel, './');
      for (const originBase of ['https://playbench.example/', 'https://cu-min.github.io/PlayBench/']) {
        const resolved = new URL(resolvedRel, originBase);
        const expectedPrefix = new URL(originBase).pathname + 'works/';
        assert.ok(
          resolved.pathname.startsWith(expectedPrefix),
          `exhibit asset ${rel} escaped base ${originBase}: ${resolved.href}`
        );
      }
    }
  }
});

test('models.json catalog integrity', () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/models.json'), 'utf8'));
  assert.ok(Array.isArray(catalog) && catalog.length >= 1);
  const vendors = new Set();
  for (const entry of catalog) {
    assert.ok(entry.vendor && typeof entry.vendor === 'string');
    assert.ok(!vendors.has(entry.vendor), `duplicate vendor: ${entry.vendor}`);
    vendors.add(entry.vendor);
    assert.ok(Array.isArray(entry.models) && entry.models.length >= 1);
    for (const m of entry.models) {
      assert.ok(typeof m === 'string' && m.trim().length > 0);
    }
  }
});

test('hash route parser handles home, valid ids, and rejects malformed routes', async () => {
  // Import pure TS utils via Node 24 native type stripping
  const utils = await import('../src/utils.ts');
  assert.deepEqual(utils.parseRouteFromHash(''), { kind: 'home' });
  assert.deepEqual(utils.parseRouteFromHash('#'), { kind: 'home' });
  assert.deepEqual(utils.parseRouteFromHash('#/'), { kind: 'home' });
  assert.deepEqual(utils.parseRouteFromHash('#/studio'), { kind: 'home' });
  assert.deepEqual(utils.parseRouteFromHash('#/studio/unknown'), { kind: 'not-found' });

  assert.deepEqual(utils.parseRouteFromHash('#/work/pelican-bicycle'), {
    kind: 'work',
    id: 'pelican-bicycle',
  });
  assert.deepEqual(utils.parseRouteFromHash('#/work/pelican-bicycle/'), {
    kind: 'work',
    id: 'pelican-bicycle',
  });

  // Round-trip encoded ID
  const specialId = 'demo 2d+3d';
  assert.deepEqual(utils.parseRouteFromHash(utils.buildWorkHash(specialId)), {
    kind: 'work',
    id: specialId,
  });

  // Invalid / extra segments / malformed encoding must map to not-found
  assert.deepEqual(utils.parseRouteFromHash('#/work/'), { kind: 'not-found' });
  assert.deepEqual(utils.parseRouteFromHash('#/work/pelican-bicycle/extra'), { kind: 'not-found' });
  assert.deepEqual(utils.parseRouteFromHash('#/work/%E0%A4%A'), { kind: 'not-found' });
  assert.deepEqual(utils.parseRouteFromHash('#/unknown'), { kind: 'not-found' });
});

test('Stage.tsx enforces strict iframe sandbox & no-referrer', () => {
  const stageSrc = fs.readFileSync(path.join(ROOT, 'src/components/Stage.tsx'), 'utf8');
  const sandboxMatch = stageSrc.match(/\bsandbox="([^"]+)"/);
  assert.ok(sandboxMatch, 'Stage iframe must specify sandbox attribute');
  assert.equal(
    sandboxMatch[1],
    'allow-scripts allow-pointer-lock',
    `Stage iframe sandbox must be exact: got "${sandboxMatch[1]}"`
  );
  assert.ok(
    stageSrc.includes('referrerPolicy="no-referrer"'),
    'Stage iframe must keep referrerPolicy="no-referrer"'
  );
});

test('dist build artifacts match manifest and resolve cleanly under root & subpath', (t) => {
  const distDir = path.join(ROOT, 'dist');
  if (!fs.existsSync(distDir)) {
    t.skip('dist/ not built yet');
    return;
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/works.json'), 'utf8'));
  for (const w of manifest.works) {
    assertCaseExactFile(distDir, w.entry);
    assertCaseExactFile(distDir, w.cover);
  }

  const distHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const assetMatches = [...distHtml.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(assetMatches.length >= 2, 'dist/index.html should reference relative ./assets/* bundles');

  for (const rel of assetMatches) {
    for (const originBase of ['https://playbench.example/', 'https://cu-min.github.io/PlayBench/']) {
      const resolved = new URL(rel, originBase);
      assert.ok(
        resolved.pathname.startsWith(new URL(originBase).pathname + 'assets/'),
        `asset ${rel} escaped base ${originBase}: ${resolved.href}`
      );
    }
    const onDisk = path.join(distDir, rel.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(onDisk), 'Missing bundle ' + rel);
    if (/\.(?:js|css)$/.test(rel)) {
      const original = fs.readFileSync(onDisk);
      assert.ok(brotliDecompressSync(fs.readFileSync(onDisk + '.br')).equals(original), rel);
      assert.ok(gunzipSync(fs.readFileSync(onDisk + '.gz')).equals(original), rel);
    }
  }
});

test('Reviewed benchmark packages keep their licenses, local dependencies, hashes and isolation', async () => {
  const { checkEntry, readJSON } = await import('./bench.mjs');
  const { works } = readJSON(path.join(ROOT, 'src/data/works.json'));
  const sources = readJSON(path.join(ROOT, 'docs/bench-sources.json'));
  const assets = path.join(ROOT, 'public');
  for (const work of works) {
    if (work.authorUrl?.includes('/blob/')) assert.ok(sources[work.id], work.id);
    if (sources[work.id]) checkEntry(work, sources[work.id], assets, assets);
  }
});

test('Benchmarks use distinct models per prompt, matching prompt hashes and valid popularity IDs', async () => {
  const { checkGroups, readJSON } = await import('./bench.mjs');
  const { works } = readJSON(path.join(ROOT, 'src/data/works.json'));
  const sources = readJSON(path.join(ROOT, 'docs/bench-sources.json'));
  checkGroups(works, sources, readJSON(path.join(ROOT, 'src/data/models.json')));
  const popularity = readJSON(path.join(ROOT, 'src/data/popularity.json'));
  if (Object.keys(popularity.opens).length) assert.match(popularity.asOf, /^\d{4}-\d{2}-\d{2}$/);
  for (const [id, n] of Object.entries(popularity.opens)) {
    assert.ok(works.some((w) => w.id === id) && Number.isSafeInteger(n) && n >= 0, id);
  }
});

test('Topic cards respect prompt order, standalone works and model counts', async () => {
  const { groupWorks, modelCount, compareEditions, categoryFor } = await import('../src/topics.ts');
  const { works } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/works.json'), 'utf8'));
  const groups = groupWorks(works);
  const family = groups.get('spinning-heptagon').sort(compareEditions);
  assert.equal(family[0].variant ?? 'standard', 'standard');
  assert.ok(modelCount(family.filter((w) => !w.variant)) >= 3);
  assert.ok(modelCount(groups.get('rollercoaster').filter((w) => w.variant === 'A')) >= 30);
  assert.equal(groups.get('webgl-fluid').length, 1);
  for (const items of groups.values()) assert.equal(new Set(items.map(categoryFor)).size, 1);
});

test('Every local script referenced by an exhibit is present in the published tree', () => {
  const { works } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/works.json'), 'utf8'));
  const base = path.join(ROOT, fs.existsSync(path.join(ROOT, 'dist/index.html')) ? 'dist' : 'public');
  for (const work of works) {
    const html = fs.readFileSync(path.join(base, work.entry), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    for (const [, src] of html.matchAll(/<script\b[^>]*?\bsrc=["']([^"']+)["']/gi)) {
      if (/^(?:[\w-]+:|\/\/|#)/.test(src)) continue;
      const file = path.posix.join(path.posix.dirname(work.entry), src.split(/[?#]/)[0]);
      assert.match(file, /^(works|vendor)\//, work.id);
      assert.ok(
        fs.statSync(path.join(base, file), { throwIfNoEntry: false })?.isFile(),
        `Missing script for ${work.id}: ${file}`
      );
    }
  }
});

test('Virtual guitar includes all compiled scripts and editor files locally', () => {
  const dir = path.join(ROOT, 'public/works/virtual-guitar');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(scripts.includes('built/app.js') && scripts.includes('lib/ace/mode-ocaml.js'));
  for (const src of scripts)
    assertCaseExactFile(path.join(ROOT, 'public'), 'works/virtual-guitar/' + src);
});

test('Share URLs reopen single works and comparisons on root and nested deployments', async () => {
  const { shareUrl, parseRouteFromHash } = await import('../src/utils.ts');
  const a = 'pelican-hype-opus',
    b = 'pelican-hype-deepseek';
  for (const base of [
    'https://example.org/',
    'https://example.org/playbench/',
    'https://example.org/PlayBench/',
  ]) {
    const pair = shareUrl(base + 'index.html?utm_campaign=preview#/work/stale', a, b);
    assert.equal(pair, base + '#/work/' + a + '?vs=' + b);
    assert.deepEqual(parseRouteFromHash(new URL(pair).hash), { kind: 'work', id: a, second: b });
    assert.equal(shareUrl(pair, a), base + '#/work/' + a);
    assert.equal(shareUrl(pair, a, a), base + '#/work/' + a);
  }
  for (const h of [
    '#/work/x?vs=',
    '#/work/x?vs=foo&b=1',
    '#/work/x?vs=%2f',
    '#/work/%2Ffoo',
    '#/work/foo?vs=%E0%A4%A',
  ]) {
    assert.equal(parseRouteFromHash(h).kind, 'not-found', h);
  }
});

test('Classic ordering applies within categories and keeps all cycling variants in one group', async () => {
  const { groupWorks, categoryFor, trackName, modelCount } = await import('../src/topics.ts');
  const { priority, classics } = await import('../src/curation.ts');
  const works = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/works.json'), 'utf8')).works;
  const groups = groupWorks(works);
  assert.equal(new Set(classics).size, classics.length);
  for (const key of classics) assert.ok(groups.has(key), key);
  const birds = groups.get('pelican-bicycle');
  assert.ok(!groups.has('pelican-line'));
  for (const [key, id, category] of [
    ['pelican-bicycle', 'pelican-seabreeze', 'classics'],
    ['spinning-heptagon', 'heptagon-codex', 'classics'],
    ['rubiks-cube-3d', 'cube-lab', '3d'],
    ['tinyworld', 'tinyworld', '3d'],
    ['storm-survival', 'storm-survival', '3d'],
  ]) {
    const item = groups.get(key)?.find((entry) => entry.id === id);
    assert.ok(item, id);
    assert.equal(categoryFor(item), category);
    assert.ok(!item.variant || item.variant === 'related');
  }
  assert.ok(modelCount(groups.get('rubiks-cube-3d')) >= 2);
  assert.ok(modelCount(birds) >= 79);
  assert.ok(birds.some((x) => x.id === 'pelican-hype-opus' && trackName(x, 'zh') === '极简 SVG'));
  assert.ok(birds.some((x) => x.id === 'pelican-svg-claude' && trackName(x, 'zh') === '海边骑行'));
  for (const category of VALID_CATEGORIES) {
    const keys = [...groups].filter(([, group]) => categoryFor(group[0]) === category).map(([id]) => id);
    assert.ok(
      keys.some((id) => priority(id) < classics.length),
      category
    );
  }
  assert.ok(priority('pelican-bicycle') < priority('spinning-hexagon'));
  assert.ok(priority('spinning-hexagon') < priority('spinning-heptagon'));
});

test('preview images decode and the compressed entry fits the transfer budget', async (t) => {
  const dist = path.join(ROOT, 'dist');
  if (!fs.existsSync(dist)) return t.skip('dist/ not built yet');
  const { default: sharp } = await import('sharp');
  const { works } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/works.json'), 'utf8'));
  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  const files = ['index.html', 'favicon.svg', ...Array.from(
    html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g), m => m[1]
  )];
  const shellBytes = files.reduce((sum, file) =>
    sum + gzipSync(fs.readFileSync(path.join(dist, file)), {level:5}).length, 0);
  let previewBytes = 0;
  for (const { id } of works) {
    const buffer = fs.readFileSync(path.join(dist, 'previews', id + '.webp'));
    const { info } = await sharp(buffer).raw().toBuffer({ resolveWithObject: true });
    assert.ok(info.width <= 480 && info.height <= 270, id);
    previewBytes += buffer.length;
  }
  t.diagnostic('Shell gzip bytes ' + shellBytes + ', mean WebP bytes ' + Math.round(previewBytes / works.length));
  assert.ok(shellBytes <= 96 * 1024, 'Review entry bundle growth before publishing');
  assert.ok(previewBytes <= works.length * 12 * 1024, 'Review thumbnail size growth');
});

test('Clock module is byte-identical to the source and heavy files have matching sidecars', async (t) => {
  const dist = path.join(ROOT, 'dist');
  if (!fs.existsSync(dist)) return t.skip('dist/ not built yet');
  const { createHash } = await import('node:crypto');
  const { clockPath, clockHash, clockIds, largeFiles } = await import('./delivery.mjs');
  const binary = fs.readFileSync(path.join(dist, clockPath));
  assert.equal(createHash('sha256').update(binary).digest('hex'), clockHash);
  assert.ok(WebAssembly.validate(binary));
  const data = binary.toString('base64');
  for (const id of clockIds) {
    const entry = path.join('works', id, 'index.html');
    assert.ok(fs.readFileSync(path.join(ROOT, 'public', entry), 'utf8').includes(data), id);
    const html = fs.readFileSync(path.join(dist, entry), 'utf8');
    assert.ok(!html.includes(data) && html.includes(clockPath), id);
    assert.ok(!html.includes("'unsafe-eval'"), id);
  }
  const files = largeFiles(dist);
  for (const name of files) {
    const file = path.join(dist, name);
    const raw = fs.readFileSync(file);
    assert.ok(brotliDecompressSync(fs.readFileSync(file + '.br')).equals(raw), name);
    assert.ok(gunzipSync(fs.readFileSync(file + '.gz')).equals(raw), name);
  }
  t.diagnostic('Verified precompressed resources: ' + files.length);
});
