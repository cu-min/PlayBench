// Embedded in the four clock exports during the build. A direct link has no parent to help.
(async function clockModule(path, integrity) {
  if (parent !== window && typeof MessageChannel === 'function') {
    const shared = await new Promise((resolve) => {
      const { port1, port2 } = new MessageChannel();
      let timer = setTimeout(() => finish(null), 1500);
      function finish(data) {
        clearTimeout(timer);
        port1.close();
        resolve(data);
      }
      port1.onmessage = ({ data }) => {
        if (data === 'loading') {
          clearTimeout(timer);
          timer = setTimeout(() => finish(null), 60000);
        } else finish(data);
      };
      parent.postMessage(path, location.origin, [port2]);
    });
    if (shared instanceof ArrayBuffer) return shared;
  }
  const response = await fetch('../../' + path, { integrity, cache: 'force-cache' });
  if (!response.ok) throw new Error('Clock module ' + response.status);
  return response.arrayBuffer();
})
