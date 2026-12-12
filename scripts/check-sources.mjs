// Query current public Git trees on demand. Never execute, publish or overwrite upstream files.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pins = JSON.parse(readFileSync(new URL('../docs/bench-revisions.json', import.meta.url)));
const include = {
  'Techdread/llm-test-bench': /^_showcase\/[^/]+\.json$/,
  'nagi-studio/nagi-bench':
    /^(cases\.json|models\/[^/]+\.json|outputs\/.*\/(?:[^/]+\.svg|[^/]+\.html|dist\/index\.html))$/,
  'neurostack-lab/llm-hype-tests':
    /^(?:[^/]+\/)?(?:[^/]+\/[^/]+\.(?:html|svg)|prompt\.md|results\.json)$/,
  'gvastethecreator/rollercoaster-bench':
    /^(?:\.archives\/)?gallery\/.*\/(?:receipt\.json|index\.html)$/,
  '2nd1st/weather-card-benchmark': /^(?:prompts\/.*\.txt|data\/.*\/slots\/0\/card\.html)$/,
};
function tree(repo, ref) {
  if (!/^(HEAD|[a-f0-9]{40})$/.test(ref)) throw Error('Invalid revision');
  const result = execFileSync(
    process.platform === 'win32' ? 'curl.exe' : 'curl',
    [
      '--disable',
      '--fail',
      '--silent',
      '--show-error',
      '--retry',
      '1',
      '--max-time',
      '30',
      '-H',
      'Accept: application/vnd.github+json',
      `https://api.github.com/repos/${repo}/git/trees/${ref}?recursive=1`,
    ],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }
  );
  const json = JSON.parse(result);
  if (json.truncated || !json.tree || !/^[a-f0-9]{40}$/.test(json.sha))
    throw Error('Incomplete Git tree');
  return json;
}
for (const [repo, pattern] of Object.entries(include)) {
  try {
    const pin = pins[repo];
    const latest = tree(repo, 'HEAD');
    const previous = latest.sha === pin ? latest : tree(repo, pin);
    const files = new Map(previous.tree.map((x) => [x.path, x.sha]));
    const changed = latest.tree.filter(
      (x) =>
        x.type === 'blob' &&
        x.sha !== files.get(x.path) &&
        (pattern.test(x.path) || /^LICENSE/.test(x.path))
    );
    const report = {
      repo,
      base: pin,
      head: latest.sha,
      changed: changed.length,
      candidates: changed.map((x) => x.path),
    };
    if (process.argv.includes('--json')) console.log(JSON.stringify(report));
    else {
      console.log(`${repo}  ${latest.sha}  ${changed.length} changed candidate files`);
      for (const item of changed.slice(0, 20)) console.log('  ' + JSON.stringify(item.path));
      if (changed.length > 20) console.log('  Use --json for the complete list.');
    }
  } catch (e) {
    console.error(repo, e.message.split('\n')[0]);
    process.exitCode = 1;
  }
}
