import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runBrowser } from './browser-runner.mjs';
import { groupWorks } from '../src/topics.ts';

const { works } = JSON.parse(readFileSync(new URL('../src/data/works.json', import.meta.url)));
const groups = groupWorks(works);
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const webkit = process.env.PB_BROWSER === 'webkit';
await runBrowser(async ({ browser, base, origin }) => {
  const failures = [];
  const context = await browser.newContext({
    locale: 'zh-CN',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(response.status() + ' ' + response.url());
  });
  await context.route('**/*', (r) => {
    const url = new URL(r.request().url());
    if (!['http:', 'https:'].includes(url.protocol) || url.origin === origin) return r.continue();
    failures.push(url.hostname);
    return r.abort();
  });
  // Clipboard is isolated, including the denied-permission branch.
  await page.addInitScript(() => {
    if (self !== top) return;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value) => {
          if (window.denied) throw Error('denied');
          window.copied = value;
        },
      },
    });
  });
  const layout = async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 1)
      console.log(
        await page.evaluate(() => [
          innerWidth,
          ...[...document.body.querySelectorAll('*')]
            .filter((n) => n.getBoundingClientRect().right > innerWidth && !n.closest('.pb-category'))
            .slice(0, 4)
            .map((n) => [
              n.tagName,
              n.className?.toString().slice(0, 40),
              n.getBoundingClientRect().right,
            ]),
        ])
      );
    assert.ok(overflow <= 1, 'Page overflows by ' + overflow);
  };
  const check = async (name) => {
    await layout();
    if (!webkit) {
      if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: axePath });
      const violations = await page.evaluate(async () => {
        const { violations } = await window.axe.run(document, {
          iframes: false,
          runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'],
          },
        });
        return violations.map((v) => [v.id, v.nodes[0].target.join(' '), v.nodes[0].failureSummary]);
      });
      assert.deepEqual(
        violations,
        [],
        name + ' accessibility ' + JSON.stringify(violations).slice(0, 430)
      );
    }
    console.log('OK', name);
  };
  const ready = async (n) => {
    await page.waitForFunction(
      (n) =>
        document.querySelectorAll('iframe').length === n && !document.querySelector('.pb-frame-status'),
      n
    );
  };
  const tap = (q) => page.locator(q).first().click();
  const cards = async (n) =>
    page.waitForFunction((n) => document.querySelectorAll('.pb-card').length === n, n);
  await page.goto(base + '?utm_source=sample#/');
  await cards(groups.size);
  await page.waitForFunction(() => document.querySelector('.pb-card img')?.naturalWidth > 0);
  assert.equal(await page.locator('iframe').count(), 0);
  assert.ok((await page.locator('img[src]').count()) <= 4, 'Mobile should only load visible previews');
  await check('mobile');
  await tap('.pb-filter');
  await check('filter');
  await tap('#filters input[type=checkbox]');
  const multi = [...groups.values()].filter(
    (list) => new Set(list.map((w) => w.model).filter(Boolean)).size > 1
  );
  await cards(multi.length);
  await page.locator('#filters select').nth(1).selectOption('models');
  await page.locator('#filters select').first().selectOption('GPT-6.3 Astra');
  assert.equal(await page.locator('.pb-filter b').textContent(), '3');
  await tap('#filters button');
  await page.keyboard.press('Escape');
  await page.locator('#filters').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.pb-filter').first().getAttribute('aria-expanded'), 'false');
  await tap('.pb-filter');
  await tap('#filters input[type=checkbox]');
  await page.locator('#filters button').first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await page.locator('#filters').waitFor({ state: 'hidden' });
  await cards(groups.size);
  await page.locator('.pb-search input').fill('七边形');
  await cards(1);
  await tap('.pb-search button');
  await cards(groups.size);
  assert.equal(await page.locator('.pb-pick, a[href="#/studio"]').count(), 0);
  await page.goto(base + '?utm_source=sample#/studio');
  await cards(groups.size);
  await page.waitForFunction(() => location.hash === '#/');
  for (const id of ['heptagon-codex', 'cube-lab', 'tinyworld', 'storm-survival', 'pelican-seabreeze']) {
    await page.locator('.pb-search input').fill(id);
    await cards(1);
    await page.locator('.pb-card a[href="#/work/' + id + '"]').waitFor();
  }
  await check('search');
  await tap('.pb-card .pb-share');
  assert.equal(await page.evaluate(() => window.copied), undefined);
  await check('share');
  const shared = await page.locator('.pb-share-modal input').inputValue();
  assert.ok(shared.startsWith(base + '#/work/') && !shared.includes('utm_source'));
  await tap('.pb-copy');
  assert.equal(await page.evaluate(() => window.copied), shared);
  await page.keyboard.press('Escape');
  await tap('.pb-card a[href="#/work/pelican-seabreeze"]');
  await ready(1);
  await tap('header button');
  await cards(1);
  await tap('.pb-search button');
  await cards(groups.size);
  await tap('header button:nth-of-type(3)');
  await page.locator('.playbench-dialog[open]').waitFor();
  await check('submission');
  await page.keyboard.press('Escape');
  await tap('header button:nth-of-type(2)');
  await tap('header button:first-child');
  await page.waitForFunction(() => document.documentElement.lang === 'en');
  for (const width of [320, 360, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    await layout();
  }
  await check('dark desktop en');
  await page.goto(base + '#/work/pelican-hype-opus?vs=pelican-hype-deepseek');
  await ready(2);
  await check('comparison');
  await tap('header .pb-share');
  await page.keyboard.press('ArrowRight');
  await tap('.pb-share-modal input');
  assert.equal(await page.evaluate(() => window.copied), page.url());
  await page.keyboard.press('Escape');
  await ready(2);
  await tap('.pb-dual');
  await ready(1);
  await page.evaluate(() => {
    window.denied = true;
  });
  await tap('header .pb-share');
  await tap('.pb-copy');
  await page.locator('.pb-share-modal [role=status]').waitFor();
  assert.equal(await page.locator('.pb-share-modal input').inputValue(), page.url());
  await page.keyboard.press('Escape');
  await page.goto(base + '#/work/pelican-hype-opus?vs=heptagon-codex');
  await ready(1);
  await page.goto(base + '#/work/%E0%A4%A');
  await page.locator('main > button').waitFor();
  assert.equal(await page.locator('iframe').count(), 0);
  await tap('main > button');
  await cards(groups.size);
  if (!webkit) {
    let offline = true;
    await page.route('**/works/pelican-hype-deepseek/index.html', (r) =>
      offline ? r.abort('failed') : r.continue()
    );
    await page.goto(base + '#/work/pelican-hype-opus?vs=pelican-hype-deepseek');
    await page.locator('.pb-frame-status.failed').waitFor();
    const first = await page.locator('iframe').first().elementHandle();
    offline = false;
    await tap('.pb-frame-status button');
    await ready(2);
    assert.equal(await first.evaluate((el) => el.isConnected), true);
    console.log('OK network retry preserves other frame');
  }
  // Exercise embedded-browser fallbacks without modifying the user's browser.
  await page.addInitScript(() => {
    if (window !== top) return;
    if (window.HTMLDialogElement) HTMLDialogElement.prototype.showModal = undefined;
    const original = window.matchMedia.bind(window);
    window.matchMedia = (q) => {
      const media = original(q);
      return {
        matches: media.matches,
        addListener: media.addListener.bind(media),
        removeListener: media.removeListener.bind(media),
      };
    };
  });
  await page.goto(base + '?legacy=1#/');
  await cards(groups.size);
  await tap('.pb-card .pb-share');
  await page.locator('.pb-dialog-shade + .pb-share-modal[open]').waitFor();
  await tap('.pb-copy');
  assert.ok((await page.evaluate(() => window.copied)).startsWith(base + '#/work/'));
  await page.keyboard.press('Escape');
  await page.locator('.pb-dialog-shade').waitFor({ state: 'detached' });
  await tap('header button:nth-of-type(3)');
  await page.locator('.pb-dialog-shade + .playbench-dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.pb-dialog-shade').waitFor({ state: 'detached' });
  console.log('OK legacy modal and theme fallbacks');
  await context.close();
  assert.deepEqual(failures, []);
});
