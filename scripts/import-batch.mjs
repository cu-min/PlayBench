// Import a manually reviewed batch. No downloads, package installation or remote execution.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { root, readJSON, checkEntry, checkGroups, identity } from './bench.mjs';

const [directory, flag] = process.argv.slice(2);
assert.ok(
  directory && (!flag || flag === '--apply'),
  'npm run sources:import -- <batch-directory> [--apply]'
);
const batch = fs.realpathSync(directory);
const local = (file) => path.join(root, file);
const assets = local('public');
const catalog = readJSON(local('src/data/works.json'));
const models = readJSON(local('src/data/models.json'));
const sources = readJSON(local('docs/bench-sources.json'));
const additions = readJSON(path.join(batch, 'catalog.json'));
const receipts = readJSON(path.join(batch, 'bench-sources.json'));
const files = new Map();
assert.ok(Array.isArray(additions) && additions.length > 0);
assert.deepEqual(Object.keys(receipts).sort(), additions.map((w) => w.id).sort());
for (const work of additions) {
  const { id, vendor, model } = work;
  assert.ok(!work.studio && receipts[id].origin !== 'PlayBench', 'External batches cannot claim Studio attribution');
  assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(!Object.hasOwn(sources, id) && !fs.existsSync(path.join(assets, 'works', id)), id);
  assert.ok(!catalog.works.some((w) => w.id === id || identity(w) === identity(work)), id);
  const dir = path.join(batch, 'works', id);
  assert.ok(fs.realpathSync(dir) === dir, id);
  const names = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of names) {
    assert.ok(
      entry.isFile() &&
        ['index.html', 'cover.jpg', 'scene.svg', 'LICENSE', 'LICENSE-DATA', 'DATA.txt'].includes(
          entry.name
        ),
      entry.name
    );
  }
  files.set(
    id,
    names.map((x) => x.name)
  );
  checkEntry(work, receipts[id], batch, assets);
  if (model) {
    let family = models.find((o) => o.vendor === vendor);
    if (!family) {
      family = { vendor, models: [] };
      models.push(family);
    }
    if (!family.models.includes(model)) family.models.push(model);
  }
  sources[id] = receipts[id];
  catalog.works.push(work);
}
checkGroups(catalog.works, sources, models);
console.log(`Validated ${additions.length} additions, ${catalog.works.length} total.`);
if (flag !== '--apply') {
  console.log('Preview only. No files written.');
} else {
  for (const [id, names] of files) {
    const target = path.join(assets, 'works', id);
    fs.mkdirSync(target);
    for (const f of names)
      fs.copyFileSync(
        path.join(batch, 'works', id, f),
        path.join(target, f),
        fs.constants.COPYFILE_EXCL
      );
  }
  for (const [file, data] of [
    ['src/data/models.json', models],
    ['docs/bench-sources.json', sources],
    ['src/data/works.json', catalog],
  ]) {
    fs.writeFileSync(local(file), JSON.stringify(data, null, 2) + '\n');
  }
  console.log('Local catalog updated. Build, run checks and review in the browser before publishing.');
}
