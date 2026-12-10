const OUTPUT_LIMIT = 4096;

const gradeScript = [
  'import json, reprlib',
  'def equivalent(actual, expected):',
  '    if isinstance(expected, dict):',
  '        return isinstance(actual, dict) and actual.keys() == expected.keys() and all(equivalent(actual[k], v) for k, v in expected.items())',
  '    if isinstance(expected, list):',
  '        return isinstance(actual, list) and len(actual) == len(expected) and all(equivalent(a, b) for a, b in zip(actual, expected))',
  '    return type(actual) is type(expected) and actual == expected',
  'def grade(source, name, raw_case):',
  '    case = json.loads(raw_case)',
  '    scope = {"__name__": "__main__"}',
  '    expected = case["expected"]',
  '    try:',
  '        exec(compile(source, "<submission>", "exec"), scope)',
  '        fn = scope.get(name)',
  '        if not callable(fn):',
  '            raise TypeError("Define a callable named " + name)',
  '        actual = fn(*case["args"])',
  '        passed = equivalent(actual, expected)',
  '        actual_text = reprlib.repr(actual)',
  '    except BaseException as error:',
  '        passed = False',
  '        actual_text = type(error).__name__ + ": " + str(error)[:500]',
  '    return json.dumps({"passed": passed, "actual": actual_text, "expectedText": repr(expected)})',
  'grade(_source, _name, _case)'
].join('\n');

self.onmessage = async ({ data, ports }) => {
  const reply = message => ports[0].postMessage(message);
  try {
    const indexURL = data.runtimeUrl;
    const { loadPyodide } = await import(indexURL + 'pyodide.mjs');
    const python = await loadPyodide({ indexURL });
    let output = '';
    let remaining = OUTPUT_LIMIT;
    let truncated = false;
    const decoder = new TextDecoder();
    const sink = { write(bytes) {
      const length = Math.min(remaining, bytes.length);
      output += decoder.decode(bytes.subarray(0, length), { stream: true });
      remaining -= length;
      truncated ||= length < bytes.length;
      return bytes.length;
    } };
    python.setStdout(sink);
    python.setStderr(sink);
    reply({ type: 'ready' });
    const rows = data.tests.map((test, index) => {
      reply({ type: 'case', index });
      const globals = python.toPy({ _source: data.source, _name: data.name, _case: JSON.stringify(test) });
      try {
        return JSON.parse(python.runPython(gradeScript, { globals }));
      } finally {
        globals.destroy();
      }
    });
    reply({ type: 'result', rows, output: output + decoder.decode(), truncated });
  } catch (error) {
    reply({ type: 'error', error: String(error).slice(0, 600) });
  }
};
