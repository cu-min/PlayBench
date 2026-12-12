// Pipe a bounded slice of the PlayBench Caddy JSON log into stdin.
// Only a date and aggregated exhibit loads leave this process.
import { createInterface } from 'node:readline';
import fs from 'node:fs';

const data = (file) => new URL('../src/data/' + file + '.json', import.meta.url);
const { works } = JSON.parse(fs.readFileSync(data('works'), 'utf8'));
const ids = new Map(works.map((w) => ['/' + w.entry, w.id]));
const counts = new Map();
let latest = 0;
if (process.stdin.isTTY) throw Error('Expected PlayBench Caddy JSON lines on stdin.');
for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  let event;
  try {
    event = JSON.parse(line);
  } catch {
    continue;
  }
  const request = event?.request;
  if (request?.method !== 'GET' || ![200, 304].includes(event.status) || !Number.isFinite(event.ts))
    continue;
  const headers = request.headers || {};
  const agent = String(headers['User-Agent'] || '');
  if (
    !agent ||
    /bot|crawler|headless|spider|curl|wget|monitor|uptime|probe|python|httpclient/i.test(agent)
  )
    continue;
  if (String(headers['Sec-Fetch-Dest']) !== 'iframe') continue;
  const id = ids.get(
    String(request.uri)
      .split('?')[0]
      .replace(/^\/PlayBench\//, '/')
  );
  if (!id) continue;
  latest = Math.max(latest, event.ts);
  counts.set(id, (counts.get(id) || 0) + 1);
}
const report = {
  asOf: latest ? new Date(latest * 1000).toISOString().slice(0, 10) : null,
  opens: Object.fromEntries([...counts].sort()),
};
const output = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--apply')) {
  if (!counts.size) throw Error('No eligible iframe opens. Current snapshot unchanged.');
  fs.writeFileSync(data('popularity'), output);
}
process.stdout.write(output);
