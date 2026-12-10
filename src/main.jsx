import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowRight, ArrowUpRight, BookOpen, Boxes, Braces, BriefcaseBusiness, ChartNoAxesColumn,
  Check, ChevronRight, ClipboardCheck, Code2, Database, FileText, GitBranch, LayoutGrid, ListChecks, Menu, ShieldCheck, Terminal, Timer, X
} from 'lucide-react';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/manrope';
import { byId, caseStudies, difficulties, diagramModes, formats, languages, modules, questions } from './bank/index.js';
import { browseQuery, browseQuestions, pageSize, readBrowse, scopeQuestions } from './bank/browse.js';
import { defaultAnswer, grade, shuffled } from './grading.js';
import { BankHome, BankResults } from './Bank.jsx';
import Question from './Question.jsx';
import './style.css';

const icons = { code: Code2, database: Database, shield: ShieldCheck, briefcase: BriefcaseBusiness, diagram: GitBranch, writing: FileText };
const nav = [
  ['bank', 'Question bank', LayoutGrid], ['cases', 'Case studies', BookOpen],
  ['mock', 'Mock exam', Timer], ['stats', 'Bank breakdown', ChartNoAxesColumn]
];
const formatIcons = { Diagram: GitBranch, SQL: Database, 'Written response': FileText, 'Single choice': ListChecks,
  'Multi-select': ClipboardCheck, Ordering: ListChecks, Matching: Boxes, 'Short answer': FileText, 'Log interpretation': Terminal };

const empty = { drafts: {}, attempts: {}, mock: null };
const storageKey = 'topcit-reviewer-v1';

function initialProgress() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || empty; }
  catch { return empty; }
}

function readRoute() {
  const [path, query] = location.hash.slice(1).split('?');
  const [page, id, session] = path.split('/');
  if (page === 'question' && byId[id]) return {
    page, id, session: ['case','mock'].includes(session) ? session : 'practice',
    browse: session === 'practice' ? readBrowse(query) : null
  };
  if (page === 'bank' && id === 'browse') return { page, browse: readBrowse(query) };
  return { page: nav.some(item => item[0] === page) ? page : 'bank' };
}

function go(page, id, session) {
  location.hash = [page, id, session].filter(Boolean).join('/');
}

function moduleIcon(module, size) {
  const Icon = icons[module.icon];
  return <span className={'module-icon ' + module.color}><Icon size={size} strokeWidth={1.9} /></span>;
}

function score(question, result) {
  if (!result) return 0;
  return question.rubric ? (result.rubric?.length || 0) / question.rubric.length : Number(result.passed === true);
}

function Chevron({ size = 17 }) { return <ChevronRight size={size} strokeWidth={1.7} />; }

function Sidebar({ active, progress, open, onNavigate, close }) {
  const answered = Object.keys(progress.attempts).length;
  return <aside className={'sidebar' + (open ? ' open' : '')}>
    <div className="brand-line">
      <button className="brand" onClick={() => onNavigate('bank')}><span className="brand-mark"><Braces size={24} strokeWidth={2.3} /></span><span>TOPCIT <strong>Reviewer</strong></span></button>
      <button type="button" className="icon-button mobile-close" aria-label="Close navigation" onClick={close}><X size={20} /></button>
    </div>
    <div className="side-label">WORKSPACE</div>
    <nav aria-label="Main navigation">
      {nav.map(([path, name, Icon]) => <button key={path} className={'nav-link' + (active === path ? ' active' : '')}
        aria-current={active === path ? 'page' : undefined} onClick={() => onNavigate(path)}><Icon size={19} strokeWidth={1.9} /> {name}
        {active === path && <span className="nav-dot" />}</button>)}
    </nav>
    <div className="sidebar-bottom">
      <div className="progress-heading"><span className="progress-symbol"><Activity size={16} /></span><strong>Practice progress</strong></div>
      <div className="progress-track" role="progressbar" aria-label="Practice progress" aria-valuenow={answered} aria-valuemin={0} aria-valuemax={questions.length}><span style={{ width: answered / questions.length * 100 + '%' }} /></div>
      <span className="progress-copy">{answered} of {questions.length} answered</span>
    </div>
  </aside>;
}

function QuestionRow({ question, result, action, status, hideModule = false }) {
  const module = modules.find(item => item.id === question.module);
  const Icon = formatIcons[question.format] || Code2;
  const subtitle = [!hideModule && module.name, question.language].filter(Boolean).join(' · ');
  return <button className="question-row" onClick={action}>
    <span className="row-main"><span className={'row-icon ' + module.color}><Icon size={18} /></span>
      <span className="row-title"><strong>{question.title}</strong>
        <small className={subtitle ? undefined : 'only-mobile'}>{subtitle}<span className="row-mobile-format">{subtitle && ' · '}{question.format}</span></small>
      </span></span>
    <span className="row-format">{question.format}</span>
    <span className={'difficulty ' + question.difficulty.toLowerCase()}><i />{question.difficulty}</span>
    <span className="row-tail">{status || (score(question, result) === 1 && <Check size={17} className="scored-icon" />)}<Chevron /></span>
  </button>;
}

function Cases({ progress }) {
  const [filter, setFilter] = useState('');
  return <>
    <div className="page-heading"><span className="eyebrow"><BookOpen size={16} /> SCENARIO PRACTICE</span><h1>Case studies</h1><p>Work through a shared scenario with four independently scored questions.</p></div>
    <div className="tab-row case-tabs"><button type="button" aria-pressed={!filter} className={!filter ? 'active' : ''} onClick={() => setFilter('')}>All modules</button>
    {modules.map(module => <button type="button" key={module.id} aria-pressed={filter === module.id} className={filter === module.id ? 'active' : ''} onClick={() => setFilter(module.id)}>{module.name}</button>)}</div>
    <div className="case-grid">{caseStudies.filter(study => !filter || study.module === filter).map(study => {
      const module = modules.find(item => item.id === study.module);
      const finished = study.ids.filter(id => progress.attempts[id]).length;
      return <article className="case-card" key={study.id}>
        <div className="case-card-top">{moduleIcon(module, 20)}<span className={'pill ' + module.color}>{module.name}</span></div>
        <h2>{study.title}</h2><p>{study.context}</p>
        <div className="case-card-tail"><span>{finished}/{study.ids.length} answered</span><button className="plain-button subtle-link" onClick={() => go('question', study.ids.find(id => !progress.attempts[id]) || study.ids[0], 'case')}>{finished && finished < study.ids.length ? 'Continue' : finished === study.ids.length ? 'Review case' : 'Start case'} <ArrowRight size={16} /></button></div>
      </article>;
    })}</div>
  </>;
}

function CountTable({ title, rows, total }) {
  return <section className="count-card"><h2>{title}</h2><table><thead><tr><th scope="col">{title}</th>{modules.map(module => <th key={module.id} scope="col" title={module.name}>{({ software:'Software', data:'Data', systems:'Systems', business:'Business' })[module.id]}</th>)}<th scope="col">Total</th></tr></thead>
    <tbody>{rows.map(([label, items]) => <tr key={label}><th scope="row">{label}</th>{modules.map(module => <td key={module.id}>{items.filter(question => question.module === module.id).length}</td>)}<td>{items.length}</td></tr>)}
      <tr className="count-total"><th scope="row">Total</th>{modules.map(module => <td key={module.id}>{total.filter(question => question.module === module.id).length}</td>)}<td>{total.length}</td></tr>
    </tbody></table></section>;
}

function Statistics() {
  const breakdown = (key, names) => names.map(name => [name, questions.filter(question => question[key] === name)]);
  return <>
    <div className="page-heading"><span className="eyebrow"><ChartNoAxesColumn size={16} /> BANK CONTENTS</span><h1>Bank breakdown</h1><p>{questions.length} questions across {modules.length} modules, including {caseStudies.flatMap(study => study.ids).length} questions in {caseStudies.length} case studies. Each question is counted once within each breakdown.</p></div>
    <div className="module-grid stats-modules">{modules.map(module => <div className="module-card" key={module.id}><div className="module-card-top">{moduleIcon(module, 21)}</div><strong>{module.name}</strong><span className="module-count">{questions.filter(question => question.module === module.id).length} questions</span></div>)}</div>
    <div className="count-grid">
      <CountTable title="Format" rows={breakdown('format', formats)} total={questions} />
      <div className="count-stack">
        <CountTable title="Difficulty" rows={breakdown('difficulty', difficulties)} total={questions} />
        <CountTable title="Programming language" rows={breakdown('language', languages)} total={questions.filter(question => question.language)} />
        <CountTable title="Diagram mode" rows={breakdown('mode', diagramModes)} total={questions.filter(question => question.mode)} />
      </div>
    </div>
  </>;
}

const defaultMockSettings = { count: 20, moduleIds: modules.map(module => module.id), focus: '' };

function mockSetupSettings(mock) {
  if (!mock) return defaultMockSettings;
  return mock.settings ?? {
    ...defaultMockSettings,
    count: mock.ids.length,
    moduleIds: modules.filter(module => mock.ids.some(id => byId[id]?.module === module.id)).map(module => module.id)
  };
}

function focusPool(focus) {
  if (!focus) return questions;
  const [key, value] = focus.split(':');
  return questions.filter(question => question[key] === value);
}

function MockSetup({ mock, start, cancel }) {
  const [settings, setSettings] = useState(() => mockSetupSettings(mock));
  const pool = focusPool(settings.focus);
  const counts = Object.fromEntries(modules.map(({ id }) => [id, pool.filter(question => question.module === id).length]));
  const available = settings.moduleIds.reduce((sum, id) => sum + counts[id], 0);
  const covered = settings.moduleIds.filter(id => counts[id] > 0).length;
  const minimum = Math.max(1, covered);
  const count = Number(settings.count);
  const valid = available > 0 && Number.isInteger(count) && count >= minimum && count <= available;

  function toggleTopic(id) {
    setSettings(old => ({ ...old, moduleIds: old.moduleIds.includes(id) ?
      old.moduleIds.filter(item => item !== id) : [...old.moduleIds, id] }));
  }

  return <form className="mock-panel mock-setup" onSubmit={event => {
    event.preventDefault();
    if (valid) start({ ...settings, count });
  }}>
    <h2>Set up your mock exam</h2>
    <fieldset className="mock-topics">
      <legend>Topics to cover</legend>
      <div className="mock-topic-grid">{modules.map(module => {
        const selected = settings.moduleIds.includes(module.id);
        return <label key={module.id} className={'mock-topic' + (selected ? ' selected' : '')}>
          <input type="checkbox" checked={selected} onChange={() => toggleTopic(module.id)} />
          <span>{module.name}<small>{counts[module.id]} available</small></span>
        </label>;
      })}</div>
    </fieldset>
    <div className="mock-fields">
      <label>Focus <select value={settings.focus} onChange={event => setSettings(old => ({ ...old, focus: event.target.value }))}>
        <option value="">Any format or language</option>
        <optgroup label="Programming languages">{languages.map(language => <option key={language} value={'language:' + language}>{language}</option>)}</optgroup>
        <optgroup label="Question formats">{formats.map(format => <option key={format} value={'format:' + format}>{format}</option>)}</optgroup>
      </select></label>
      <label>Number of questions <input type="number" inputMode="numeric" min={minimum} max={Math.max(minimum, available)} step="1"
        aria-describedby="mock-count-help" required value={settings.count} onChange={event => setSettings(old => ({ ...old, count: event.target.value }))} /></label>
    </div>
    <p id="mock-count-help" aria-live="polite">{available > 0 ?
      'Choose ' + minimum + '–' + available + ' questions. The exam will cover ' + covered + ' matching ' + (covered === 1 ? 'module.' : 'modules.') :
      settings.moduleIds.length ? 'No questions match this focus in the selected topics.' : 'Select at least one topic.'}</p>
    {mock && <p>Starting a new exam replaces your current mock exam.</p>}
    <div className="mock-setup-actions">
      <button className="button primary" type="submit" disabled={!valid}>Start mock exam <ArrowRight size={17} /></button>
      {mock && <button className="button secondary" type="button" onClick={cancel}>Cancel</button>}
    </div>
  </form>;
}

function Mock({ mock, start, finish, grading, error }) {
  const [configuring, setConfiguring] = useState(false);
  const answered = Object.keys(mock?.answers || {}).length;
  const total = mock?.ids.reduce((sum, id) => sum + score(byId[id], mock.results?.[id]), 0) ?? 0;
  const locked = Boolean(mock?.results);
  const pending = mock?.ids.filter(id => mock.results?.[id]?.pendingRubric && !mock.results[id].rubric).length ?? 0;
  return <>
    <div className="page-heading"><span className="eyebrow"><Timer size={16} /> EXAM PRACTICE</span><h1>Mock exam</h1><p>Choose what to practice, then submit the exam to review your score and worked solutions.</p></div>
    {!mock || configuring ? <MockSetup mock={mock} start={settings => { start(settings); setConfiguring(false); }} cancel={() => setConfiguring(false)} /> :
      <section className="bank-panel mock-panel-active">
        <div className="mock-top">
          <div><h2>{locked ? 'Exam results' : 'Your mock exam'}</h2><p>{locked ? Number(total.toFixed(2)) + ' / ' + mock.ids.length + ' points' + (pending ? ' · ' + pending + ' written responses to self-score' : '') : answered + ' of ' + mock.ids.length + ' answers saved'}</p></div>
          <div className="mock-top-actions">
            <button className="button secondary" onClick={() => setConfiguring(true)} disabled={Boolean(grading)}>New exam</button>
            {!locked && <button className="button primary" onClick={finish} disabled={!answered || Boolean(grading)}>{grading || 'Submit exam'} {!grading && <ArrowRight size={16} />}</button>}
          </div>
        </div>
        {error && <p className="inline-error" role="alert">{error}</p>}
        <div>{mock.ids.map(id => <QuestionRow key={id} question={byId[id]} result={mock.results?.[id]} status={locked ? (mock.results[id]?.pendingRubric && !mock.results[id]?.rubric ? <span className="row-status">Rubric</span> : <span className="row-status">{Number(score(byId[id], mock.results[id]).toFixed(2))}/1</span>) :
          Boolean(mock.answers[id]) && <span className="row-status">Saved</span>} action={() => { if (!grading) go('question', id, 'mock'); }} />)}</div>
      </section>}
  </>;
}

function pickMock({ count, moduleIds, focus }) {
  const seed = String(Date.now());
  const eligible = focusPool(focus);
  const groups = modules.filter(module => moduleIds.includes(module.id)).map(({ id }) => ({
    id, pool: shuffled(eligible.filter(question => question.module === id), seed + id), size: 0
  }));
  const order = shuffled(groups, seed);
  const rounds = Math.max(0, ...groups.map(group => group.pool.length));
  let remaining = count;
  for (let round = 0; round < rounds && remaining > 0; round++) {
    for (const group of order) {
      if (remaining > 0 && group.size < group.pool.length) {
        group.size++;
        remaining--;
      }
    }
  }
  return groups.flatMap(({ id, pool, size }) => {
    if (size < 3) return pool.slice(0, size).map(question => question.id);
    const featured = id === 'software' ? pool.find(question => question.tests) :
      id === 'data' ? pool.find(question => question.dataset) : pool.find(question => question.correct !== undefined);
    const priority = [...new Set([pool.find(question => question.rubric), pool.find(question => question.nodes), featured].filter(Boolean))];
    return [...priority, ...pool.filter(question => !priority.includes(question))].slice(0, size).map(question => question.id);
  });
}

function sameAnswer(first, second) { return JSON.stringify(first) === JSON.stringify(second); }

function App() {
  const [route, setRoute] = useState(readRoute);
  const [progress, setProgress] = useState(initialProgress);
  const [menu, setMenu] = useState(false);
  const [grading, setGrading] = useState('');
  const [mockError, setMockError] = useState('');
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    const listener = () => {
      setRoute(readRoute());
      setMenu(false);
      document.getElementById('main-content')?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    };
    addEventListener('hashchange', listener);
    return () => removeEventListener('hashchange', listener);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
    catch { setStorageError(true); }
  }, [progress]);
  useEffect(() => {
    document.title = route.page === 'question' ? byId[route.id].title + ' | TOPCIT Reviewer' : 'TOPCIT Reviewer';
  }, [route]);
  const question = byId[route.id];
  const scope = route.browse?.scope;
  const pool = useMemo(() => scope ? scopeQuestions(scope) : questions, [scope]);
  const filtered = useMemo(() => {
    if (!scope) return questions;
    const attempts = question && scope.status === 'unanswered' ?
      { ...progress.attempts, [question.id]: undefined } : progress.attempts;
    return browseQuestions(pool, scope, attempts);
  }, [scope, pool, question, progress.attempts]);
  const listPage = Math.min(route.browse?.page ?? 0, Math.max(0, Math.ceil(filtered.length / pageSize) - 1));

  const mock = progress.mock;
  const session = route.session === 'mock' && mock?.ids.includes(route.id) ? 'mock' : route.session === 'case' && question?.caseId ? 'case' : 'practice';
  const active = route.page === 'question' ? ({ mock: 'mock', case: 'cases', practice: 'bank' })[session] : route.page;
  const isMock = session === 'mock';
  const saved = question ? isMock ? mock.answers[question.id] : progress.attempts[question.id] : null;
  const currentDraft = question ? isMock ? mock.drafts[question.id] : progress.drafts[question.id] : null;
  const value = question ? (isMock && mock.results ? saved?.value : currentDraft?.value ?? saved?.value) ?? defaultAnswer(question) : null;
  const result = question ? isMock ? mock.results?.[question.id] ?? (saved && sameAnswer(saved.value, value) ? { saved: true } : null) :
    (saved && sameAnswer(saved.value, value) ? saved.result : null) : null;

  function setDraft(next) {
    const update = drafts => ({ ...drafts, [question.id]: { value: next } });
    setProgress(old => isMock ? { ...old, mock: { ...old.mock, drafts: update(old.mock.drafts) } } :
      { ...old, drafts: update(old.drafts) });
  }

  async function saveAnswer() {
    if (isMock) {
      if (grading || mock.results) return;
      setProgress(old => ({ ...old, mock: { ...old.mock, answers: { ...old.mock.answers, [question.id]: { value } } } }));
      return;
    }
    const evaluation = await grade(question, value);
    setProgress(old => ({ ...old, attempts: { ...old.attempts, [question.id]: { value, result: evaluation } } }));
  }

  function scoreRubric(index) {
    const update = entry => {
      const rubric = entry.rubric ?? [];
      return { ...entry, rubric: rubric.includes(index) ? rubric.filter(item => item !== index) : [...rubric, index] };
    };
    setProgress(old => {
      if (isMock) return { ...old, mock: { ...old.mock, results: { ...old.mock.results, [question.id]: update(old.mock.results[question.id]) } } };
      const entry = old.attempts[question.id];
      return { ...old, attempts: { ...old.attempts, [question.id]: { ...entry, result: update(entry.result) } } };
    });
  }

  async function finishExam() {
    if (grading) return;
    const entries = Object.entries(mock.answers);
    const results = {};
    setMockError('');
    try {
      for (let i = 0; i < entries.length; i++) {
        const [id, answer] = entries[i];
        setGrading('Checking ' + (i + 1) + ' of ' + entries.length + '…');
        results[id] = await grade(byId[id], answer.value);
      }
      setProgress(old => ({ ...old, mock: { ...old.mock, results } }));
    } catch {
      setMockError('The exam could not be graded. Your saved answers are available for another attempt.');
    } finally {
      setGrading('');
    }
  }

  function startExam(settings) {
    const ids = pickMock(settings);
    setProgress(old => ({ ...old, mock: { ids, settings, drafts: {}, answers: {}, results: null } }));
    setMockError('');
  }

  const ids = question ? isMock ? mock.ids : session === 'case' ? caseStudies.find(study => study.id === question.caseId).ids :
    (filtered.some(item => item.id === question.id) ? filtered : questions).map(item => item.id) : [];
  const index = ids.indexOf(route.id);
  const navigate = page => { setMenu(false); go(page); };
  const contextQuery = scope ? browseQuery(scope, route.page === 'question' ? route.browse.page : listPage) : '';
  const openQuestion = id => {
    if (session === 'practice' && scope) {
      location.hash = 'question/' + id + '/practice' + contextQuery;
    } else {
      go('question', id, session);
    }
  };
  function updateBrowse(patch, page = 0) {
    const hash = '#bank/browse' + browseQuery({ ...scope, ...patch }, page);
    history.replaceState(history.state, '', hash);
    setRoute(readRoute());
  }
  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content').focus(); }}>Skip to content</a>
    {menu && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMenu(false)} />}
    <Sidebar active={active} progress={progress} open={menu} onNavigate={navigate} close={() => setMenu(false)} />
    <div className="app-main">
      <header className="topbar">
        <button className="icon-button menu-toggle" aria-label="Open navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}><Menu size={22} /></button>
        <div className="breadcrumbs"><span>Workspace</span><Chevron size={13} /><strong>{nav.find(item => item[0] === active)[1]}</strong></div>
      </header>
      <main className="content" id="main-content" tabIndex="-1">
        {storageError && <p className="inline-error" role="alert">Local storage is unavailable. Drafts and progress will last until this page closes.</p>}
        {route.page === 'bank' && (scope ?
          <BankResults scope={scope} pool={pool} filtered={filtered} page={listPage} update={updateBrowse}
            clear={() => updateBrowse({ module: scope.set ? '' : scope.module, search: '', format: '', difficulty: '', language: '', status: '' })}
            attempts={progress.attempts} openQuestion={openQuestion} row={QuestionRow} icon={moduleIcon} /> :
          <BankHome attempts={progress.attempts} icon={moduleIcon} />)}
        {route.page === 'cases' && <Cases progress={progress} />}
        {route.page === 'stats' && <Statistics />}
        {route.page === 'mock' && <Mock mock={mock} start={startExam} finish={finishExam} grading={grading} error={mockError} />}
        {question && <Question key={session + question.id} question={question} value={value} result={result} onChange={setDraft} onSubmit={saveAnswer} onRubric={scoreRubric}
          back={() => { if (scope) location.hash = 'bank/browse' + contextQuery; else go(active); }}
          previous={index > 0 ? () => openQuestion(ids[index - 1]) : null}
          next={index >= 0 && index < ids.length - 1 ? () => openQuestion(ids[index + 1]) : null}
          position={(index + 1) + ' of ' + ids.length} session={session} mockComplete={Boolean(mock?.results)}
          onFinishMock={() => go('mock')} />}
        <footer className="page-footer"><span>TOPCIT Reviewer</span><button className="plain-button" onClick={() => go('stats')}>Bank breakdown <ArrowUpRight size={13} /></button></footer>
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
