export function shuffled(values, seed) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const j = (state >>> 0) % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function orderedOptions(question) {
  const indices = question.order.map((_, index) => index);
  const result = shuffled(indices, question.id);
  return result.every((value, index) => value === index) ? [...result.slice(1), result[0]] : result;
}

export function defaultAnswer(question) {
  if (question.tests || question.dataset) return question.starter;
  if (question.fields) return question.fields.map(() => '');
  if (question.nodes) return question.initial;
  if (question.order) return orderedOptions(question);
  if (question.pairs) return question.pairs.map(() => '');
  if (Array.isArray(question.correct)) return [];
  if (question.options) return null;
  return '';
}

export function describeEdge(edge, question) {
  return question.nodes[edge.from] + ' → ' + question.nodes[edge.to] + ' · ' + edge.label + (edge.cardinality === 'None' ? '' : ' · ' + edge.cardinality);
}

export function gradeDiagram(question, answer) {
  const details = [];
  const seen = new Set();
  for (const edge of answer) {
    const labelMatch = question.edges.find(expected => expected.label === edge.label);
    const description = describeEdge(edge, question);
    if (!labelMatch) {
      details.push({ description, message: 'This connection is not required.' });
    } else if (edge.from === labelMatch.to && edge.to === labelMatch.from) {
      details.push({ description, message: 'The direction is reversed. Start at ' + question.nodes[labelMatch.from] + '.' });
    } else if (edge.from !== labelMatch.from || edge.to !== labelMatch.to) {
      details.push({ description, message: 'Incorrect endpoints for this relationship.' });
    } else if (edge.cardinality !== labelMatch.cardinality) {
      details.push({ description, message: 'Incorrect cardinality. Expected ' + labelMatch.cardinality + '.' });
    } else if (seen.has(edge.label)) {
      details.push({ description, message: 'Duplicate connection.' });
    } else {
      seen.add(edge.label);
      details.push({ description, message: 'Correct connection.', correct: true });
    }
  }
  for (const edge of question.edges) {
    if (!answer.some(item => item.label === edge.label)) {
      details.push({ description: 'Missing ' + edge.label, message: 'Add ' + describeEdge(edge, question) + '.' });
    }
  }
  return { passed: seen.size === question.edges.length && details.every(item => item.correct), diagram: details };
}

function normalize(text) {
  return text.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]$/, '');
}

function exactOutput(text) {
  return text.replaceAll('\r\n', '\n').replace(/\n$/, '');
}

export async function grade(question, answer) {
  if (question.tests) {
    const { runPython } = await import('./runtime/client.js');
    const result = await runPython(question, answer, false);
    return { ...result, passed: result.type === 'result' && result.rows.every(row => row.passed) };
  }
  if (question.dataset) {
    const { runSql } = await import('./runtime/client.js');
    return runSql(question, answer, false);
  }
  if (question.rubric) return { pendingRubric: true };
  if (question.nodes) return gradeDiagram(question, answer);
  if (question.fields) {
    const fields = question.fields.map(([accepted], index) => accepted.includes(answer[index]?.trim()));
    return { passed: fields.every(Boolean), fields };
  }
  if (question.order) return { passed: question.order.every((_, index) => answer[index] === index) };
  if (question.pairs) return { passed: question.pairs.every((_, index) => answer[index] === String(index)) };
  if (Array.isArray(question.correct)) {
    return { passed: answer.length === question.correct.length && question.correct.every(index => answer.includes(index)) };
  }
  if (question.options) return { passed: question.correct === answer };
  const transform = question.exact ? exactOutput : normalize;
  return { passed: question.answers.some(value => transform(value) === transform(answer)) };
}
