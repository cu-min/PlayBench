import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '..');
export const readJSON = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
export const edition = (w) => [w.topic, w.variant || 'standard'].join('/');
export const identity = (w) => [edition(w), w.model].join('/');
const pins = readJSON(path.join(root, 'docs/bench-revisions.json'));
const hex = /^[0-9a-f]{64}$/;
const hasRemoteTag =
  /<(?:script|link|iframe|image|img|audio|video)\b[^>]*(?:src|href)\s*=\s*["'](?:https?:)?\/\//i;
const sha = (text) => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');

export function checkEntry(w, receipt, assets, shared) {
  assert.match(w.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.match(w.topic, /^[a-z0-9-]+$/);
  assert.ok(['classics', '3d', 'physics', 'games', 'ui', 'wildcards'].includes(w.category), w.id);
  if (receipt.modelUnspecified) assert.ok(!w.model && !w.vendor && w.harness && w.authorUrl, w.id);
  for (const s of [w.title.zh, w.title.en, ...(receipt.modelUnspecified ? [] : [w.model, w.vendor])])
    assert.ok(typeof s === 'string' && s.trim(), w.id);
  assert.match(w.addedAt, /^\d{4}-\d{2}-\d{2}$/);
  const dir = path.join(assets, 'works', w.id);
  const file = (name) => path.join(dir, name);
  assert.equal(w.entry, `works/${w.id}/index.html`);
  assert.equal(w.cover, `works/${w.id}/cover.jpg`);
  assert.ok(fs.statSync(file('cover.jpg')).size > 100, w.id);
  if (receipt.origin === 'PlayBench') {
    // These early entries were authored directly in public/ and have no separate source file.
    if (!['mars-transfer', 'voxel-pagoda', 'hypercube-bounce'].includes(w.id))
      assert.match(receipt.sourceHash, hex);
    assert.equal(w.authorUrl, undefined);
  } else {
    const match = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/blob\/[0-9a-f]{40}\/.+$/.exec(
      w.authorUrl
    );
    assert.ok(match && Object.hasOwn(pins, match[1]) && w.author?.length, w.id);
    assert.equal(
      receipt.license,
      match[1] === 'nagi-studio/nagi-bench' ? 'LICENSE-DATA' : 'LICENSE',
      w.id
    );
    assert.ok(fs.statSync(file(receipt.license)).size > 300, w.id);
    assert.match(receipt.sourceHash, hex);
  }
  if (receipt.questionHash) assert.match(receipt.questionHash, hex);
  if (receipt.caseHash) assert.match(receipt.caseHash, hex);
  if (w.topic === 'weather') assert.match(fs.readFileSync(file('DATA.txt'), 'utf8'), /Open-Meteo/);
  const html = fs.readFileSync(file('index.html'), 'utf8');
  assert.equal(sha(html), receipt.entrySha256, w.id);
  assert.match(
    html.slice(0, 500),
    /<meta http-equiv="Content-Security-Policy" content="default-src 'none';/i,
    w.id
  );
  assert.ok(!hasRemoteTag.test(html), w.id);
  if (receipt.svgSha256 || html.includes('./scene.svg')) {
    const svg = fs.readFileSync(file('scene.svg'), 'utf8');
    assert.equal(sha(svg), receipt.svgSha256, w.id);
    assert.ok(
      !/<script|<foreignObject|<!ENTITY|<iframe|(?:href|src)\s*=\s*['"](?:https?:|\/\/)/i.test(svg),
      w.id
    );
  }
  for (const [, rel] of html.matchAll(/<script[^>]*\bsrc=["']([^"']+)["']/gi)) {
    assert.match(rel, /^\.\.\/\.\.\/vendor\/three\/[0-9.]+\/[a-f0-9.-]+\.js$/i, w.id);
    const lib = path.join(shared, rel.slice(6));
    assert.ok(
      fs.statSync(lib).isFile() && fs.statSync(path.join(path.dirname(lib), 'LICENSE')).isFile(),
      w.id
    );
  }
}

export function checkGroups(works, receipts, models) {
  const index = new Map(works.map((w) => [w.id, w]));
  const fingerprints = new Map(),
    seen = new Set(),
    sources = new Set();
  for (const [id, r] of Object.entries(receipts)) {
    const w = index.get(id);
    assert.ok(w, `Missing work ${id}`);
    assert.ok(
      r.modelUnspecified || models.some((v) => v.vendor === w.vendor && v.models.includes(w.model)),
      id
    );
    assert.ok(!seen.has(identity(w)), `Duplicate model in ${edition(w)}`);
    seen.add(identity(w));
    if (r.sourceHash) {
      assert.ok(!sources.has(r.sourceHash), `Duplicate source ${id}`);
      sources.add(r.sourceHash);
    }
    const hash = r.questionHash || r.caseHash;
    if (fingerprints.has(edition(w)))
      assert.equal(hash, fingerprints.get(edition(w)), `Prompt mismatch ${id}`);
    fingerprints.set(edition(w), hash);
  }
}
