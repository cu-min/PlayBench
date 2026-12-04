import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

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
    assert.ok(entries.includes(segment), `case-exact path segment "${segment}" missing under ${current}`);
    current = path.join(current, segment);
  }
  assert.ok(fs.statSync(current).isFile(), `expected regular file, got non-file: ${current}`);
}

test('works.json manifest integrity & strict public asset checks', async () => {
  const utils = await import('../src/utils.ts');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/works.json'), 'utf8'));
  assert.equal(manifest.version, 1);
  assert.ok(Array.isArray(manifest.works) && manifest.works.length >= 1, 'manifest.works must be non-empty');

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
    if (w.likes !== undefined) {
      assert.ok(Number.isInteger(w.likes) && w.likes >= 0, `likes must be non-negative integer: ${w.likes}`);
    }
    if (w.featured !== undefined) {
      assert.equal(typeof w.featured, 'boolean', `featured must be boolean when present`);
    }

    assertCaseExactFile(path.join(ROOT, 'public'), w.entry);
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
    assert.ok(fs.existsSync(onDisk), `missing built bundle referenced by dist/index.html: ${onDisk}`);
  }
});
