import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { runBrowser } from './browser-runner.mjs';

const { works } = JSON.parse(readFileSync(new URL('../src/data/works.json', import.meta.url)));
const ids = process.argv.slice(2);
const queue = ids.length ? works.filter((w) => ids.includes(w.id)) : works;
if (ids.length) assert.equal(queue.length, new Set(ids).size, 'Unknown exhibit ID');
const desktop = process.env.PB_DESKTOP === '1';
const failures = [];
const viewport = desktop ? { width: 1280, height: 800 } : { width: 390, height: 844 };
// Give WebGL resources a hard lifetime even if a browser retains GPU memory after navigation.
const batchSize = 12;
for (let start = 0; start < queue.length; start += batchSize) {
  const batch = queue.slice(start, start + batchSize);
  await runBrowser(async ({ browser, base, origin }) => {
    const context = await browser.newContext({ viewport, locale: 'zh-CN', hasTouch: !desktop });
    let issues = [];
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === origin || !['https:', 'http:'].includes(url.protocol)) return route.continue();
      issues.push('External request ' + url.hostname);
      await route.abort();
    });
    let page;
    for (const item of batch) {
      if (!page || page.isClosed()) {
        await page?.close();
        page = await context.newPage();
        page.setDefaultTimeout(10000);
        page.on('pageerror', (error) => issues.push(error.message.slice(0, 150)));
        page.on('response', (response) => {
          if (response.status() >= 400)
            issues.push(response.status() + ' ' + new URL(response.url()).pathname);
        });
        page.on('console', (message) => {
          if (message.type() === 'error') issues.push(message.text().slice(0, 160));
        });
      }
      issues = [];
      let stats;
      try {
        const url = base + '#/work/' + encodeURIComponent(item.id);
        await page.goto(url, { waitUntil: 'domcontentloaded' });
        const locator = page.locator('iframe');
        await page.waitForFunction(
          (src) => document.querySelector('iframe')?.src === src,
          base + item.entry
        );
        assert.equal(await locator.count(), 1);
        assert.equal(await locator.getAttribute('sandbox'), 'allow-scripts allow-pointer-lock');
        assert.equal(await locator.getAttribute('referrerpolicy'), 'no-referrer');
        const frame = await (await locator.elementHandle()).contentFrame();
        // This legacy entry redirects immediately, sometimes before contentFrame() resolves.
        const target = item.id === 'drum-synth-js' ? 'works/drum-synth-js/demo/standalone.html' : item.entry;
        await frame.waitForURL(base + target, { waitUntil: 'load' });
        await page.locator('.pb-frame-status').waitFor({ state: 'hidden', timeout: 18000 });
        if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
          issues.push('Host overflow');
        for (const wait of [item.topic === 'pelican-bicycle' ? 140 : 440, 1300, 2400]) {
          await page.waitForTimeout(wait);
          const clip = await locator.boundingBox();
          assert(clip && clip.height > 80 && clip.width > 100, 'Empty iframe');
          const screenshot = await page.screenshot({ clip, timeout: 20000 });
          const small = await sharp(screenshot).resize(192, 128, { fit: 'fill' }).png().toBuffer();
          const { channels, entropy } = await sharp(small).stats();
          const sd = Math.max(...channels.slice(0, 3).map((c) => c.stdev));
          stats = { sd: Math.round(sd * 10) / 10, entropy: Math.round(entropy * 100) / 100 };
          if (stats.sd > 2 && stats.entropy > 0.05) break;
        }
        if (stats.sd <= 2 || stats.entropy <= 0.05) issues.push('Possibly blank frame');
      } catch (error) {
        issues.push(error.message.slice(0, 180));
        await page.close().catch(() => {});
      }
      const result = { id: item.id, ...stats, issues: [...new Set(issues)] };
      if (issues.length) failures.push(result);
      console.log(JSON.stringify(result));
    }
    await context.close();
  });
}
console.log(JSON.stringify({ viewport, checked: queue.length, failures: failures.length }));
if (failures.length) process.exitCode = 1;
