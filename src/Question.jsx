import React, { lazy, Suspense, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Check, CircleAlert, Clock3, Code2, Database, FlaskConical, Lightbulb, Play, Save, Send, Undo2 } from 'lucide-react';
import { caseStudies, datasets, modules } from './bank/index.js';
import { Diagram } from './Diagram.jsx';
import { defaultAnswer, describeEdge, shuffled } from './grading.js';

const CodeEditor = lazy(() => import('./CodeEditor.jsx'));

export function Table({ columns, values }) {
  return <div className="data-table-wrap"><table className="data-table"><thead><tr>{columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr></thead>
    <tbody>{values.length ? values.map((row, index) => <tr key={index}>{row.map((value, i) => <td key={i}>{value === null ? <em>NULL</em> : String(value)}</td>)}</tr>) :
      <tr><td colSpan={columns.length}>No rows returned</td></tr>}</tbody></table></div>;
}

function Dataset({ dataset }) {
  const tables = Object.keys(dataset.schema);
  const [table, setTable] = useState(tables[0]);
  const columns = Array.from(dataset.schema[table].matchAll(/(\w+)\s+(?:INTEGER|TEXT)\b/g), match => match[1]);
  return <details className="dataset"><summary><Database size={16} /> {dataset.name} dataset</summary>
    <p>{dataset.description}</p>
    <div className="dataset-schema">{Object.entries(dataset.schema).map(([name, fields]) => <div key={name}><strong>{name}</strong><code>{fields}</code></div>)}</div>
    <div className="tab-row" aria-label="Dataset tables">{tables.map(name => <button key={name} type="button" className={table === name ? 'active' : ''} onClick={() => setTable(name)} aria-pressed={table === name}>{name}</button>)}</div>
    <Table columns={columns} values={dataset.rows[table]} />
  </details>;
}

function BlankCode({ question, value, onChange }) {
  return <div className="blank-code" role="group" aria-label="Python code with editable blanks">
    {question.starter.split('\n').map((line, index) => <div className="blank-line" key={index}>
      <span className="line-number" aria-hidden="true">{index + 1}</span>
      <code>{line.split(/(\{\{\d+\}\})/).map((part, i) => {
        if (!part.startsWith('{{')) return <span key={i}>{part}</span>;
        const blank = Number(part.slice(2, -2)) - 1;
        return <input key={i} aria-label={'Blank ' + (blank + 1)} placeholder={'Blank ' + (blank + 1)} value={value[blank]} size={Math.max(8, value[blank].length + 1)}
          autoCapitalize="off" autoComplete="off" spellCheck={false}
          onChange={event => onChange(value.map((old, index) => index === blank ? event.target.value : old))} />;
      })}</code>
    </div>)}
  </div>;
}

function Options({ question, value, onChange }) {
  const multi = Array.isArray(question.correct);
  const order = shuffled(question.options.map((_, index) => index), question.id + ' options');
  return <fieldset className="answer-options"><legend className="sr-only">{multi ? 'Choose all correct answers' : 'Choose one answer'}</legend>
    {order.map((index, position) => {
      const checked = multi ? value.includes(index) : value === index;
      return <label key={index} className={'answer-option' + (checked ? ' selected' : '')}>
        <input type={multi ? 'checkbox' : 'radio'} name={question.id} checked={checked}
          onChange={() => onChange(multi ? checked ? value.filter(item => item !== index) : [...value, index] : index)} />
        <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + position)}</span>
        <span className={question.options[index].includes('\n') ? 'option-code' : ''}>{question.options[index]}</span>
      </label>;
    })}
  </fieldset>;
}

function Order({ question, value, onChange }) {
  function move(index, target) {
    const items = [...value];
    [items[index], items[target]] = [items[target], items[index]];
    onChange(items);
  }
  return <ol className="order-list">{value.map((item, index) => <li key={item}><span className="option-letter">{index + 1}</span><span>{question.order[item]}</span>
    <div className="order-controls">
      <button type="button" className="icon-button" aria-label={'Move ' + question.order[item] + ' up'} disabled={!index} onClick={() => move(index, index - 1)}><ArrowUp size={15} /></button>
      <button type="button" className="icon-button" aria-label={'Move ' + question.order[item] + ' down'} disabled={index === value.length - 1} onClick={() => move(index, index + 1)}><ArrowDown size={15} /></button>
    </div></li>)}</ol>;
}

function Matching({ question, value, onChange }) {
  const options = shuffled(question.pairs.map((_, index) => index), question.id + ' matching');
  return <div className="matching-list">{question.pairs.map(([label], index) => <label key={label}>{label}
    <select value={value[index]} onChange={event => onChange(value.map((item, i) => i === index ? event.target.value : item))}>
      <option value="">Choose a match</option>{options.map(i => <option key={i} value={i}>{question.pairs[i][1]}</option>)}
    </select></label>)}</div>;
}

function AnswerInput({ question, value, onChange, busy }) {
  if (question.nodes) return <Diagram question={question} value={value} onChange={onChange} />;
  if (question.tests || question.dataset) {
    return <div className="coding-workspace">
      <div className="code-heading"><span><Code2 size={16} /> {question.language || 'SQLite'}</span><span><Save size={13} /> Draft autosaves</span></div>
      <Suspense fallback={<div className="editor-loading">Loading editor…</div>}>
        <CodeEditor language={question.language || 'SQL'} value={value} onChange={onChange} readOnly={busy} />
      </Suspense>
    </div>;
  }
  if (question.fields) return <BlankCode question={question} value={value} onChange={onChange} />;
  if (question.options) return <Options question={question} value={value} onChange={onChange} />;
  if (question.order) return <Order question={question} value={value} onChange={onChange} />;
  if (question.pairs) return <Matching question={question} value={value} onChange={onChange} />;
  return <label className="text-answer">{question.exact ? 'Console output' : 'Your answer'}
    <textarea rows={question.rubric ? 7 : question.exact ? 4 : 2}
      spellCheck={!question.exact} className={question.exact ? 'mono' : ''} value={value} onChange={event => onChange(event.target.value)}
      placeholder={question.rubric ? 'Explain your reasoning…' : question.exact ? 'Enter the exact output' : 'Type your answer'} />
  </label>;
}

function PythonResults({ question, result, sample }) {
  const tests = question.tests.filter(test => !sample || test.sample);
  const failure = result.rows?.findIndex(row => !row.passed) ?? result.caseIndex;
  const test = tests[failure];
  const row = result.rows?.[failure] ?? (test && { expectedText: JSON.stringify(test.expected), actual: 'Execution timed out' });
  return <>
    {result.rows ? <p>{result.rows.filter(item => item.passed).length} of {result.rows.length} {sample ? 'sample ' : ''}tests passed.</p> : <p>{result.error}</p>}
    {test && <div className="test-failure">
      <h4>{test.sample ? 'Failing sample test' : 'Failing edge-case test'}</h4>
      <dl><div><dt>Input</dt><dd><code>{question.name}({test.args.map(arg => JSON.stringify(arg)).join(', ')})</code></dd></div>
        <div><dt>Expected</dt><dd><code>{row.expectedText}</code></dd></div>
        <div><dt>Actual</dt><dd><code>{row.actual}</code></dd></div></dl>
      <p>{test.explanation}</p>
    </div>}
    {result.output && <><h4>Console output</h4><pre className="output-console">{result.output}{result.truncated ? '\n[Output capped at 4 KB]' : ''}</pre></>}
  </>;
}

function SqlResults({ result, preview }) {
  if (!result.actual) return <p>{result.error}</p>;
  return <>
    {!preview && result.extended && <p>Checked against the extended practice dataset.</p>}
    <h4>{preview ? 'Query results' : 'Your rows'}</h4><Table {...result.actual} />
    {!preview && !result.passed && <><h4>Expected rows</h4><Table {...result.expected} /></>}
  </>;
}

function workedText(question) {
  if (question.order) return question.order.map((item, index) => (index + 1) + '. ' + item).join('\n');
  if (question.pairs) return question.pairs.map(pair => pair.join(' → ')).join('\n');
  if (question.options) return [question.correct].flat().map(index => question.options[index]).join('\n');
  if (question.nodes) return question.edges.map(edge => describeEdge(edge, question)).join('\n');
  return question.solution || question.answers?.join(' / ');
}

function Feedback({ question, result, sample, onRubric }) {
  const correct = result.passed ?? (sample && (result.rows?.every(row => row.passed) || result.actual));
  return <section className={'feedback ' + (correct ? 'positive' : result.pendingRubric ? 'neutral' : 'negative')} aria-live="polite">
    <h3>{correct ? <Check size={20} /> : result.pendingRubric ? <BookOpen size={20} /> : <CircleAlert size={20} />}
      {sample ? question.dataset && result.actual ? 'Query preview' : correct ? 'Sample tests passed' : 'Sample run' :
        result.pendingRubric ? 'Review and score your response' : correct ? 'Correct' : result.type === 'timeout' ? 'Execution timed out' : 'Needs another look'}
    </h3>
    {question.tests && <PythonResults question={question} result={result} sample={sample} />}
    {question.dataset && <SqlResults result={result} preview={sample} />}
    {!sample && <>
      {question.explanation && <p>{question.explanation}</p>}
      {question.fields && <ol className="blank-feedback">{question.fields.map(([accepted, explanation], index) =>
        <li key={index}><strong>Blank {index + 1} {result.fields[index] ? '✓' : '· review'}</strong> <code>{accepted.join(' / ')}</code><p>{explanation}</p></li>)}</ol>}
      {result.diagram && <ul className="diagram-feedback">{result.diagram.map(({ description, message, correct }, index) =>
        <li key={index}><strong>{correct ? '✓ ' : '• '}{description}</strong><span>{message}</span></li>)}</ul>}
      {question.rubric ? <>
        <h4>Worked answer</h4><p>{question.solution}</p>
        <fieldset className="rubric-list"><legend>Scoring rubric · {result.rubric?.length || 0}/{question.rubric.length}</legend>
          <p>Choose each criterion your answer meets. Each is worth one point.</p>
          {question.rubric.map((criterion, index) => <label key={criterion}><input type="checkbox" checked={result.rubric?.includes(index) ?? false} onChange={() => onRubric(index)} />{criterion}</label>)}
        </fieldset>
      </> : !question.fields && <details className="worked-answer">
        <summary><Lightbulb size={16} /> {question.tests || question.dataset ? 'Worked solution' : 'Answer key'}</summary>
        <pre>{workedText(question)}</pre>
      </details>}
    </>}
  </section>;
}

function hasAnswer(question, value) {
  if (question.tests) return Boolean(value.trim());
  if (question.dataset) return value.trim() && value.trim() !== question.starter.trim();
  if (question.order || question.nodes) return true;
  if (question.fields || question.pairs) return value.every(item => item.trim());
  if (Array.isArray(value)) return value.length > 0;
  return typeof value === 'string' ? value.trim() : value !== null;
}

export default function Question({ question, value, onChange, result, onSubmit, onRubric, back, next, previous, position, session, mockComplete, onFinishMock }) {
  const [sample, setSample] = useState(null);
  const [busy, setBusy] = useState('');
  const [submitError, setSubmitError] = useState('');
  const locked = session === 'mock' && mockComplete;
  const mockActive = session === 'mock' && !mockComplete;
  const study = session === 'case' ? caseStudies.find(item => item.id === question.caseId) : null;
  const module = modules.find(item => item.id === question.module);
  const canRun = question.tests || question.dataset;

  async function runSample() {
    setBusy('sample');
    setSample(null);
    try {
      const { runPython, runSql } = await import('./runtime/client.js');
      setSample(question.tests ? await runPython(question, value, true) : await runSql(question, value, true));
    } catch {
      setSample({ type: 'error', error: 'The runtime could not be loaded. Try again.' });
    } finally {
      setBusy('');
    }
  }

  async function submit() {
    setBusy('submit');
    setSample(null);
    setSubmitError('');
    try {
      await onSubmit();
    } catch {
      setSubmitError('The answer could not be checked. Your draft is still available.');
    } finally {
      setBusy('');
    }
  }

  return <div className="question-page">
    <div className="question-nav"><button className="plain-button" onClick={back}><ArrowLeft size={17} /> {session === 'mock' ? 'Back to mock exam' : study ? 'All case studies' : 'Question bank'}</button>
      {position && <span>Question {position}</span>}</div>
    {study && <aside className="case-context"><div className="eyebrow"><BookOpen size={15} /> CASE STUDY</div><h2>{study.title}</h2><p>{study.context}</p></aside>}
    {mockActive && <div className="mock-banner"><Clock3 size={16} /> Mock exam · Feedback appears after you submit the exam.</div>}
    <div className="question-layout">
      <article className="question-card">
        <div className="question-meta"><span className={'pill ' + module.color}>{module.name}</span><span className="pill gray">{question.mode || question.format}</span>{question.language && <span className="pill gray">{question.language}</span>}<span className={'difficulty ' + question.difficulty.toLowerCase()}><i />{question.difficulty}</span></div>
        <h1>{question.title}</h1><p className="question-prompt">{question.prompt}</p>
        {question.dataset && <Dataset dataset={datasets[question.dataset]} />}
        {question.tests && <details className="sample-example" open><summary><FlaskConical size={16} /> Sample input and expected result</summary>
          <pre>{question.name}({question.tests[0].args.map(arg => JSON.stringify(arg)).join(', ')})<br />→ {JSON.stringify(question.tests[0].expected)}</pre>
        </details>}
        {question.starter && !question.fields && !canRun && <pre className="snippet">{question.starter}</pre>}
        {locked ? <details className="submitted-answer" open><summary>Your submitted answer</summary>
          <pre>{question.nodes ? value.map(edge => describeEdge(edge, question)).join('\n') :
            question.order ? value.map(index => question.order[index]).join('\n') :
            question.pairs ? value.map((index, i) => question.pairs[i][0] + ' → ' + (index === '' ? 'Unanswered' : question.pairs[Number(index)][1])).join('\n') :
            question.options ? [value].flat().filter(index => index !== null).map(index => question.options[index]).join('\n') :
            Array.isArray(value) ? value.join(' / ') : value || 'Unanswered'}</pre>
        </details> : <AnswerInput question={question} value={value} onChange={nextValue => { setSample(null); setSubmitError(''); onChange(nextValue); }} busy={Boolean(busy)} />}
        {!locked && <div className="question-actions">
          {canRun && !mockActive && <button className="button secondary" type="button" onClick={runSample} disabled={Boolean(busy) || !value.trim()}>
            <Play size={16} /> {busy === 'sample' ? 'Running…' : question.tests ? 'Run sample tests' : 'Run query'}
          </button>}
          <button className="button primary" type="button" onClick={submit} disabled={Boolean(busy) || !hasAnswer(question, value)}>
            {mockActive ? <Save size={16} /> : <Send size={16} />} {busy === 'submit' ? 'Checking…' : mockActive ? 'Save answer' : 'Submit answer'}
          </button>
          {canRun && <button className="plain-button reset-code" type="button" disabled={Boolean(busy)} onClick={() => { setSample(null); setSubmitError(''); onChange(defaultAnswer(question)); }}><Undo2 size={16} /> Reset code</button>}
          {mockActive && result?.saved && <span className="saved-note" role="status"><Check size={14} /> Saved</span>}
        </div>}
        {submitError && <p role="alert" className="inline-error">{submitError}</p>}
        {sample && !mockActive && <Feedback question={question} result={sample} sample />}
        {result && !mockActive && <Feedback question={question} result={result} onRubric={onRubric} />}
      </article>
      <div className="question-pagination">{previous && <button className="button secondary" disabled={Boolean(busy)} onClick={previous}><ArrowLeft size={16} /> Previous</button>}
        {next && <button className="button secondary next-question" disabled={Boolean(busy)} onClick={next}>Next question <ArrowRight size={16} /></button>}
        {!next && mockActive && <button className="button primary next-question" onClick={onFinishMock}>Review and submit exam <ArrowRight size={16} /></button>}
      </div>
    </div>
  </div>;
}
