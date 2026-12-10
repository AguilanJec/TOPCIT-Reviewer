import pythonSource from './python.worker.js?raw';

const base = import.meta.env.BASE_URL;
const runtimeUrl = new URL(base + 'runtime/', window.location.origin).href;
const startupLimit = 30_000;
const executionLimit = 3500;

function execute(start, payload) {
  return new Promise(resolve => {
    let timer;
    let dispose;
    let complete = false;
    let caseIndex;
    const finish = result => {
      if (complete) return;
      complete = true;
      clearTimeout(timer);
      dispose?.();
      resolve(result);
    };
    const receive = message => {
      if (message.type === 'ready') {
        clearTimeout(timer);
        timer = setTimeout(() => finish({
          type: 'timeout', caseIndex,
          error: 'Timed out after 3.5 seconds. Check for an infinite loop or work that grows too quickly.'
        }), executionLimit);
      } else if (message.type === 'case') {
        caseIndex = message.index;
      } else if (message.type === 'result' || message.type === 'error') {
        finish(message);
      }
    };
    timer = setTimeout(() => finish({ type: 'error', error: 'The runtime did not load within 30 seconds. Try again.' }), startupLimit);
    try {
      dispose = start({ ...payload, runtimeUrl }, receive);
    } catch (error) {
      finish({ type: 'error', error: String(error) });
    }
  });
}

function startPython(payload, receive) {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = 'Isolated Python runtime';
  frame.sandbox = 'allow-scripts';
  frame.src = base + 'python-sandbox.html';
  const listen = event => {
    if (event.source !== frame.contentWindow || event.origin !== 'null') return;
    if (event.data?.type === 'sandbox-ready') {
      frame.contentWindow.postMessage({ source: pythonSource, payload }, '*');
    } else if (event.data) {
      receive(event.data);
    }
  };
  window.addEventListener('message', listen);
  document.body.append(frame);
  return () => {
    window.removeEventListener('message', listen);
    frame.remove();
  };
}

function startSql(payload, receive) {
  const worker = new Worker(new URL('./sql.worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = event => receive(event.data);
  worker.onerror = () => receive({ type: 'error', error: 'SQLite could not start in this browser.' });
  worker.postMessage(payload);
  return () => worker.terminate();
}

export const runPython = (question, source, samples) => execute(startPython, {
  source, name: question.name, tests: question.tests.filter(test => !samples || test.sample)
});

export const runSql = (question, source, preview) => execute(startSql, {
  id: question.id, source, preview
});
