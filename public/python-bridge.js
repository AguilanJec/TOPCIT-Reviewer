window.addEventListener('message', event => {
  if (event.source !== parent || event.origin !== new URL(location.href).origin) return;
  const { source, payload } = event.data ?? {};
  if (typeof source !== 'string') return;
  const workerUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  const worker = new Worker(workerUrl);
  const channel = new MessageChannel();
  channel.port1.onmessage = message => {
    URL.revokeObjectURL(workerUrl);
    parent.postMessage(message.data, event.origin);
    if (message.data.type === 'result' || message.data.type === 'error') {
      worker.terminate();
      channel.port1.close();
    }
  };
  worker.onerror = error => {
    URL.revokeObjectURL(workerUrl);
    parent.postMessage({ type: 'error', error: error.message || 'Python could not start in this browser.' }, event.origin);
    worker.terminate();
    channel.port1.close();
  };
  worker.postMessage(payload, [channel.port2]);
}, { once: true });

parent.postMessage({ type: 'sandbox-ready' }, new URL(location.href).origin);
