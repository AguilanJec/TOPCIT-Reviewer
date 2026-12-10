import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { difficulties, formats, languages, modules, questions } from './bank/index.js';
import { browseQuery, pageSize, practiceSets, scopeQuestions } from './bank/browse.js';

function browseLink(scope = {}) { return '#bank/browse' + browseQuery(scope); }

export function BankHome({ attempts, icon }) {
  const [search, setSearch] = useState('');
  return <div className="library-home">
    <header className="library-heading">
      <div><h1>Question bank</h1><p>{questions.length} practice questions across {modules.length} TOPCIT modules.</p></div>
      <a className="button secondary" href={browseLink()}>Browse all questions <ArrowRight size={16} /></a>
    </header>
    <form className="library-search" onSubmit={event => {
      event.preventDefault();
      location.hash = browseLink({ search: search.trim() });
    }}>
      <label className="search"><Search size={20} /><input type="search" aria-label="Search all questions" placeholder="Search by topic or keyword…"
        value={search} onChange={event => setSearch(event.target.value)} /></label>
      <button className="button primary" type="submit">Search</button>
    </form>
    <section className="library-section" aria-labelledby="modules-heading">
      <h2 id="modules-heading">Browse by module</h2>
      <div className="library-modules">{modules.map(module => {
        const pool = scopeQuestions({ module: module.id });
        const answered = pool.filter(q => attempts[q.id]).length;
        return <a key={module.id} href={browseLink({ module: module.id })} className="library-module">
          {icon(module, 24)}
          <div className="library-module-copy">
            <h3>{module.name}</h3>
            <p>{module.description}</p>
            {answered ? <div className="module-progress">
              <span className="progress-track" aria-hidden="true"><span style={{ width: answered / pool.length * 100 + '%' }} /></span>
              <small>{answered} of {pool.length} answered</small>
            </div> : <small>{pool.length} questions</small>}
          </div>
          <ChevronRight size={18} className="library-chevron" aria-hidden="true" />
        </a>;
      })}</div>
    </section>
    <section className="library-section collection-section" aria-labelledby="sets-heading">
      <h2 id="sets-heading">Practice by format</h2>
      <div className="library-sets">{practiceSets.map(set => <a key={set.id} href={browseLink({ set: set.id })} className="library-set">
        {icon(set, 19)}
        <div><h3>{set.name}</h3><p>{set.description}</p><small>{scopeQuestions({ set: set.id }).length} questions</small></div>
        <ChevronRight size={16} className="library-chevron" aria-hidden="true" />
      </a>)}</div>
    </section>
  </div>;
}

function Filter({ label, options, value, onChange }) {
  return <label className="library-filter">{label}
    <select value={value} onChange={event => onChange(event.target.value)}>
      <option value="">Any {label.toLowerCase()}</option>
      {options.map(option => typeof option === 'string' ? <option key={option}>{option}</option> :
        <option value={option.id} key={option.id}>{option.name}</option>)}
    </select>
  </label>;
}

const statuses = [
  ['', 'All questions'], ['unanswered', 'Unanswered'], ['answered', 'Answered']
];

export function BankResults({ scope, pool, filtered, page, update, clear, attempts, openQuestion, row: QuestionRow, icon }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const heading = useRef(null);
  const module = modules.find(module => module.id === scope.module);
  const set = practiceSets.find(set => set.id === scope.set);
  const title = set?.name ?? module?.name ?? 'All questions';
  const activeLanguages = languages.filter(language => scope.language === language || pool.some(q => q.language === language));
  const moduleOptions = set ? modules.filter(item => item.id === scope.module || questions.some(q => q.module === item.id && set.match(q))) : modules;
  const filters = [
    { key: 'module', label: 'Module', options: moduleOptions.length > 1 || scope.module ? moduleOptions : [] },
    { key: 'format', label: 'Format', options: formats.filter(format => scope.format === format || pool.some(q => q.format === format)) },
    { key: 'difficulty', label: 'Difficulty', options: difficulties },
    { key: 'language', label: 'Language', options: set?.id === 'programming' ? [] : activeLanguages }
  ].filter(filter => filter.options.length);
  const filterKeys = filters.filter(filter => scope[filter.key] && (filter.key !== 'module' || set));
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);

  function movePage(index) {
    update({}, index);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }

  return <div className="library-results">
    <a className="library-back plain-button" href="#bank"><ArrowLeft size={16} /> Question bank</a>
    <header className="library-heading results-heading">
      <div className="results-title">{(set || module) && icon(set || module, 24)}
        <div><h1>{title}</h1><p>{set?.description ?? module?.description ?? 'Search and filter the complete TOPCIT bank.'}</p></div>
      </div>
    </header>
    <section className="bank-panel results-panel" aria-labelledby="results-heading">
      <div className="results-controls">
        <label className="search"><Search size={18} /><input type="search" aria-label="Search questions" placeholder={module || set ? 'Search within this view…' : 'Search questions…'}
          value={scope.search} onChange={event => update({ search: event.target.value })} /></label>
        <button type="button" className={'button secondary filter-toggle' + (filtersOpen ? ' expanded' : '')} aria-expanded={filtersOpen} aria-controls="library-filters"
          onClick={() => setFiltersOpen(open => !open)}><SlidersHorizontal size={16} /> Filters{filterKeys.length ? ' (' + filterKeys.length + ')' : ''}</button>
      </div>
      <div className="library-filter-panel" id="library-filters" hidden={!filtersOpen}>
        {filters.map(filter => <Filter key={filter.key} label={filter.label} options={filter.options} value={scope[filter.key]}
          onChange={value => update({ [filter.key]: value })} />)}
      </div>
      {filterKeys.length > 0 && <div className="filter-summary">
        {filterKeys.map(filter => {
          const value = filter.key === 'module' ? module?.name : scope[filter.key];
          return <button key={filter.key} type="button" className="filter-chip" aria-label={'Remove ' + value + ' filter'} onClick={() => update({ [filter.key]: '' })}>{value}<X size={13} /></button>;
        })}
      </div>}
      {set?.id === 'programming' && activeLanguages.length > 0 && <div className="result-status language-shortcuts" role="group" aria-label="Programming language">
        {['', ...activeLanguages].map(language => <button type="button" key={language} aria-pressed={scope.language === language}
          onClick={() => update({ language })}>{language || 'All languages'}</button>)}
      </div>}
      <div className="result-status-bar">
        <div className="result-status" role="group" aria-label="Practice status">{statuses.map(([value, label]) =>
          <button key={label} aria-pressed={scope.status === value} type="button" onClick={() => update({ status: value })}>{label}</button>)}</div>
        <h2 tabIndex="-1" id="results-heading" ref={heading} className="count-badge" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'question' : 'questions'}</h2>
      </div>
      {visible.length ? <>
        <div className="question-list">
          <div className="list-header" aria-hidden="true"><span>Question</span><span>Format</span><span>Difficulty</span><span /></div>
          {visible.map(question => <QuestionRow key={question.id} question={question} result={attempts[question.id]?.result}
            action={() => openQuestion(question.id)} hideModule={Boolean(module)} />)}
        </div>
        <div className="table-pagination library-pagination">
          <span>{page * pageSize + 1}–{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}</span>
          <div><button type="button" className="button secondary" aria-label="Previous page" disabled={page === 0} onClick={() => movePage(page - 1)}><ChevronLeft size={16} /> Previous</button>
            <button type="button" className="button secondary" aria-label="Next page" disabled={(page + 1) * pageSize >= filtered.length} onClick={() => movePage(page + 1)}>Next <ChevronRight size={16} /></button></div>
        </div>
      </> : <div className="empty-state"><Search size={24} /><h3>No matching questions</h3>
        <p>{scope.status === 'answered' ? 'Complete an answer to see it here.' : 'Try a broader search or reset your filters.'}</p>
        <button type="button" className="button secondary" onClick={clear}>Reset search and filters</button>
      </div>}
    </section>
  </div>;
}
