import assert from 'node:assert/strict';
import { runBrowser } from './browser-runner.mjs';
import { clockIds, clockPath } from './delivery.mjs';

await runBrowser(async ({ browser, base, origin }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  });
  let modules = 0;
  const errors = [];
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.href === base + clockPath) modules++;
    if (url.origin === origin || !['http:', 'https:'].includes(url.protocol)) return route.continue();
    errors.push(url.hostname);
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(24000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 140));
  });
  await page.addInitScript(() => {
    window.completedModules = 0;
    window.ticks = 0;
    const instantiate = WebAssembly.instantiate;
    WebAssembly.instantiate = async (...args) => {
      const result = await instantiate(...args);
      window.completedModules++;
      return result;
    };
    const frame = window.requestAnimationFrame;
    window.requestAnimationFrame = (fn) =>
      frame.call(window, (t) => {
        window.ticks++;
        fn(t);
      });
  });
  const enter = async (...ids) => {
    await page.goto(base + '#/work/' + ids.join('?vs='), { waitUntil: 'domcontentloaded' });
    const urls = ids.map((id) => base + 'works/' + id + '/index.html');
    await page.waitForFunction((urls) => {
      const frames = [...document.querySelectorAll('iframe')];
      return (
        !document.querySelector('.pb-frame-status') &&
        frames.length === urls.length &&
        frames.every((f, i) => f.src === urls[i])
      );
    }, urls);
    return urls.map((url) => page.frames().find((frame) => frame.url() === url));
  };
  const clock = async (...ids) => {
    for (const frame of await enter(...ids)) {
      assert.ok(frame);
      assert.equal(await frame.evaluate(() => innerWidth), 390, 'Mismatch between device and frame scale');
      if (frame.url().includes('glm-5-3-flash')) await frame.locator('#play').click();
      await frame.waitForFunction(
        () => window.completedModules > 0 && document.querySelector('canvas')?.width > 1
      );
      if (frame.url().includes('glm-5-3-flash')) {
        await frame.waitForFunction(() => window.__filmT > .25 && parseFloat(document.querySelector('#scrubFill').style.width) > 0);
        const play = frame.locator('#btnPlay');
        await play.click();
        const paused = await frame.evaluate(() => window.__filmT);
        await page.waitForTimeout(250);
        assert.equal(await frame.evaluate(() => window.__filmT), paused);
        await play.click();
        await frame.waitForFunction((t) => window.__filmT > t + .2, paused);
        await frame.locator('#btnReplay').click();
        await frame.waitForFunction((t) => window.__filmT > 0 && window.__filmT < t, paused);
        console.log('OK GLM clock playback, pause, resume and replay');
      }
    }
  };
  for (const id of clockIds) await clock(id);
  await clock(clockIds[1], clockIds[2]);
  assert.equal(modules, 1, 'Four clocks and a comparison should need one module request');
  console.log('OK four clocks + dual view, one WASM request');
  await page.goto(base + 'works/' + clockIds[0] + '/index.html');
  await page.waitForFunction(() => window.completedModules > 0);
  assert.equal(modules, 2, 'Direct link must work independently of gallery');
  console.log('OK standalone clock');
  for (const id of ['storm-survival', 'tinyworld']) {
    const [frame] = await enter(id);
    await frame.waitForFunction(() => window.ticks > 4);
    const pixels = await frame.evaluate(() =>
      Math.max(...Array.from(document.querySelectorAll('canvas'), (c) => c.width * c.height))
    );
    assert.ok(pixels > 10000 && pixels <= 1600000, id + ' viewport budget: ' + pixels);
    const visibility = (hidden) =>
      frame.evaluate((value) => {
        Object.defineProperty(document, 'hidden', { configurable: true, value });
        document.dispatchEvent(new Event('visibilitychange'));
      }, hidden);
    const idle = async () => {
      await page.waitForTimeout(220);
      const ticks = await frame.evaluate(() => window.ticks);
      await page.waitForTimeout(300);
      assert.equal(await frame.evaluate(() => window.ticks), ticks, id + ' idle loop');
      return ticks;
    };
    await visibility(true);
    const hiddenCount = await idle();
    await visibility(false);
    await frame.waitForFunction((n) => window.ticks > n + 2, hiddenCount);
    if (id === 'storm-survival') {
      await frame.locator('#pause').click();
      const paused = await idle();
      await frame.locator('#pause').click();
      await frame.waitForFunction((n) => window.ticks > n + 2, paused);
    }
    console.log('OK', id, 'hidden and resumed, pixels', pixels);
  }
  await context.close();
  assert.deepEqual(errors, []);
}, 3);
