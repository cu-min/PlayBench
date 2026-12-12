// Always test the production build on loopback, including deployment under a subdirectory.
import { chromium, webkit } from 'playwright-core';
import { preview } from 'vite';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

export async function runBrowser(run, scale = 1) {
  const server = await preview({
    root: fileURLToPath(new URL('../', import.meta.url)),
    configFile: false,
    base: '/PlayBench/',
    logLevel: 'error',
    preview: {
      host: '127.0.0.1',
      port: 0,
      strictPort: true,
      open: false,
      headers: { 'Access-Control-Allow-Origin': '*' },
    },
  });
  let browser;
  try {
    const { port, address } = server.httpServer.address();
    assert.equal(address, '127.0.0.1');
    const origin = 'http://127.0.0.1:' + port;
    browser =
      process.env.PB_BROWSER === 'webkit'
        ? await webkit.launch({ executablePath: process.env.PB_WEBKIT_PATH })
        : await chromium.launch({ channel: process.env.PB_BROWSER || 'chrome', args: ['--mute-audio', '--force-device-scale-factor=' + scale] });
    await run({ browser, base: origin + '/PlayBench/', origin });
  } finally {
    await browser?.close();
    await server.close();
  }
}
