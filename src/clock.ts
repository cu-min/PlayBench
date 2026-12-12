import clock from './data/clock.json';
import { resolveAssetUrl } from './utils';

let pending: Promise<ArrayBuffer> | undefined;
let release: number | undefined;

// Opaque frames cannot reliably reuse each other's HTTP cache. Share only verified bytes,
// never a running WebAssembly instance, model state or an arbitrary URL from a frame.
function clockBytes() {
  if (!pending) {
    pending = fetch(resolveAssetUrl(clock.path), {
      integrity: clock.integrity,
      cache: 'force-cache',
    }).then((response) => {
      if (!response.ok) throw new Error('Clock module ' + response.status);
      return response.arrayBuffer();
    });
  }
  const request = pending;
  window.clearTimeout(release);
  release = window.setTimeout(() => {
    if (pending === request) pending = undefined;
  }, 45000);
  return request;
}

export function serveClock(id: string, frame: HTMLIFrameElement | null) {
  if (!frame || !clock.ids.includes(id)) return;
  const respond = (event: MessageEvent) => {
    if (
      event.source !== frame.contentWindow ||
      event.origin !== 'null' ||
      event.data !== clock.path ||
      event.ports.length !== 1
    )
      return;
    window.removeEventListener('message', respond);
    const port = event.ports[0];
    port.postMessage('loading');
    const request = clockBytes();
    request
      .then(
        (bytes) => port.postMessage(bytes),
        () => {
          if (pending === request) pending = undefined;
          port.postMessage(null);
        }
      )
      .finally(() => port.close());
  };
  window.addEventListener('message', respond);
  return () => window.removeEventListener('message', respond);
}
